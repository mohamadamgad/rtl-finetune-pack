import * as React from "react";

export interface TreeNode {
  key: string;
  title: string;
  children?: TreeNode[];
  disabled?: boolean;
  checkable?: boolean;
  selectable?: boolean;
  icon?: React.ReactNode;
  isLeaf?: boolean;
}

export interface TreeProps extends React.HTMLAttributes<HTMLDivElement> {
  treeData: TreeNode[];
  checkable?: boolean;
  selectable?: boolean;
  multiple?: boolean;
  defaultExpandedKeys?: string[];
  defaultSelectedKeys?: string[];
  defaultCheckedKeys?: string[];
  expandedKeys?: string[];
  selectedKeys?: string[];
  checkedKeys?: string[];
  onExpand?: (expandedKeys: string[], info: { expanded: boolean; node: TreeNode }) => void;
  onSelect?: (selectedKeys: string[], info: { selected: boolean; node: TreeNode }) => void;
  onCheck?: (checkedKeys: string[], info: { checked: boolean; node: TreeNode }) => void;
  showLine?: boolean;
  showIcon?: boolean;
  blockNode?: boolean;
  loadData?: (node: TreeNode) => Promise<void>;
}

export const Tree = React.forwardRef<HTMLDivElement, TreeProps>(
  ({
    treeData,
    checkable = false,
    selectable = true,
    multiple = false,
    defaultExpandedKeys = [],
    defaultSelectedKeys = [],
    defaultCheckedKeys = [],
    expandedKeys: controlledExpandedKeys,
    selectedKeys: controlledSelectedKeys,
    checkedKeys: controlledCheckedKeys,
    onExpand,
    onSelect,
    onCheck,
    showLine = false,
    showIcon = false,
    blockNode = false,
    loadData,
    className,
    ...rest
  }, ref) => {
    const [internalExpandedKeys, setInternalExpandedKeys] = React.useState<string[]>(defaultExpandedKeys);
    const [internalSelectedKeys, setInternalSelectedKeys] = React.useState<string[]>(defaultSelectedKeys);
    const [internalCheckedKeys, setInternalCheckedKeys] = React.useState<string[]>(defaultCheckedKeys);
    const [loadingKeys, setLoadingKeys] = React.useState<string[]>([]);

    const isExpandedControlled = controlledExpandedKeys !== undefined;
    const isSelectedControlled = controlledSelectedKeys !== undefined;
    const isCheckedControlled = controlledCheckedKeys !== undefined;

    const expandedKeys = isExpandedControlled ? controlledExpandedKeys : internalExpandedKeys;
    const selectedKeys = isSelectedControlled ? controlledSelectedKeys : internalSelectedKeys;
    const checkedKeys = isCheckedControlled ? controlledCheckedKeys : internalCheckedKeys;

    const classes = `tree ${showLine ? "tree-show-line" : ""} ${
      blockNode ? "tree-block-node" : ""
    } ${className || ""}`.trim();

    const updateExpandedKeys = (newKeys: string[], info: { expanded: boolean; node: TreeNode }) => {
      if (onExpand) {
        onExpand(newKeys, info);
      }
      if (!isExpandedControlled) {
        setInternalExpandedKeys(newKeys);
      }
    };

    const updateSelectedKeys = (newKeys: string[], info: { selected: boolean; node: TreeNode }) => {
      if (onSelect) {
        onSelect(newKeys, info);
      }
      if (!isSelectedControlled) {
        setInternalSelectedKeys(newKeys);
      }
    };

    const updateCheckedKeys = (newKeys: string[], info: { checked: boolean; node: TreeNode }) => {
      if (onCheck) {
        onCheck(newKeys, info);
      }
      if (!isCheckedControlled) {
        setInternalCheckedKeys(newKeys);
      }
    };

    const getAllDescendantKeys = (node: TreeNode): string[] => {
      const keys = [node.key];
      if (node.children) {
        node.children.forEach(child => {
          keys.push(...getAllDescendantKeys(child));
        });
      }
      return keys;
    };

    const handleExpand = async (node: TreeNode) => {
      const isExpanded = expandedKeys.includes(node.key);
      const newExpandedKeys = isExpanded
        ? expandedKeys.filter(key => key !== node.key)
        : [...expandedKeys, node.key];

      if (!isExpanded && loadData && (!node.children || node.children.length === 0)) {
        setLoadingKeys(prev => [...prev, node.key]);
        try {
          await loadData(node);
        } finally {
          setLoadingKeys(prev => prev.filter(key => key !== node.key));
        }
      }

      updateExpandedKeys(newExpandedKeys, { expanded: !isExpanded, node });
    };

    const handleSelect = (node: TreeNode) => {
      if (!selectable || node.disabled || (node.selectable === false)) return;

      const isSelected = selectedKeys.includes(node.key);
      let newSelectedKeys: string[];

      if (multiple) {
        newSelectedKeys = isSelected
          ? selectedKeys.filter(key => key !== node.key)
          : [...selectedKeys, node.key];
      } else {
        newSelectedKeys = isSelected ? [] : [node.key];
      }

      updateSelectedKeys(newSelectedKeys, { selected: !isSelected, node });
    };

    const handleCheck = (node: TreeNode) => {
      if (!checkable || node.disabled || (node.checkable === false)) return;

      const isChecked = checkedKeys.includes(node.key);
      const descendantKeys = getAllDescendantKeys(node);
      
      let newCheckedKeys: string[];
      if (isChecked) {
        // Uncheck node and all descendants
        newCheckedKeys = checkedKeys.filter(key => !descendantKeys.includes(key));
      } else {
        // Check node and all descendants
        newCheckedKeys = [...new Set([...checkedKeys, ...descendantKeys])];
      }

      updateCheckedKeys(newCheckedKeys, { checked: !isChecked, node });
    };

    const handleKeyDown = (e: React.KeyboardEvent, node: TreeNode) => {
      switch (e.key) {
        case "Enter":
        case " ":
          e.preventDefault();
          if (checkable && (node.checkable !== false)) {
            handleCheck(node);
          } else if (selectable && (node.selectable !== false)) {
            handleSelect(node);
          }
          break;
        case "ArrowRight":
          e.preventDefault();
          if (!expandedKeys.includes(node.key) && (node.children || loadData)) {
            handleExpand(node);
          }
          break;
        case "ArrowLeft":
          e.preventDefault();
          if (expandedKeys.includes(node.key)) {
            handleExpand(node);
          }
          break;
      }
    };

    const renderTreeNode = (node: TreeNode, level: number = 0): React.ReactNode => {
      const isExpanded = expandedKeys.includes(node.key);
      const isSelected = selectedKeys.includes(node.key);
      const isChecked = checkedKeys.includes(node.key);
      const isLoading = loadingKeys.includes(node.key);
      const hasChildren = node.children && node.children.length > 0;
      const canExpand = hasChildren || (loadData && !node.isLeaf);

      return (
        <div key={node.key} className="tree-treenode" role="treeitem" aria-expanded={canExpand ? isExpanded : undefined}>
          <div
            className={`tree-node-content ${isSelected ? "tree-node-selected" : ""} ${
              node.disabled ? "tree-node-disabled" : ""
            }`}
            style={{ paddingLeft: `${level * 24}px` }}
            onClick={() => !node.disabled && handleSelect(node)}
            onKeyDown={(e) => handleKeyDown(e, node)}
            tabIndex={0}
            aria-selected={selectable ? isSelected : undefined}
            aria-checked={checkable ? isChecked : undefined}
            aria-disabled={node.disabled}
          >
            {canExpand && (
              <button
                type="button"
                className={`tree-switcher ${isExpanded ? "tree-switcher-open" : "tree-switcher-close"}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleExpand(node);
                }}
                aria-label={isExpanded ? "Collapse" : "Expand"}
                disabled={node.disabled}
              >
                {isLoading ? "..." : isExpanded ? "−" : "+"}
              </button>
            )}
            
            {!canExpand && showLine && (
              <span className="tree-switcher tree-switcher-noop" />
            )}

            {checkable && node.checkable !== false && (
              <label className="tree-checkbox-wrapper">
                <input
                  type="checkbox"
                  className="tree-checkbox"
                  checked={isChecked}
                  onChange={() => handleCheck(node)}
                  disabled={node.disabled}
                  aria-label={`Check ${node.title}`}
                />
                <span className="tree-checkbox-inner" />
              </label>
            )}

            {showIcon && node.icon && (
              <span className="tree-icon">{node.icon}</span>
            )}

            <span className="tree-title">{node.title}</span>
          </div>

          {hasChildren && isExpanded && (
            <div className="tree-child-tree" role="group">
              {node.children!.map(child => renderTreeNode(child, level + 1))}
            </div>
          )}
        </div>
      );
    };

    return (
      <div {...rest} ref={ref} className={classes} role="tree">
        {treeData.map(node => renderTreeNode(node))}
      </div>
    );
  }
);
Tree.displayName = "Tree";