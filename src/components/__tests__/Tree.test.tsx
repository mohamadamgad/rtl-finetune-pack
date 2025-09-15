import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tree } from "../Tree";

const mockTreeData = [
  {
    key: "parent1",
    title: "Parent 1",
    children: [
      { key: "child1", title: "Child 1" },
      { key: "child2", title: "Child 2" },
    ],
  },
  {
    key: "parent2", 
    title: "Parent 2",
    children: [
      {
        key: "child3",
        title: "Child 3",
        children: [
          { key: "grandchild1", title: "Grandchild 1" },
        ],
      },
    ],
  },
  { key: "leaf", title: "Leaf Node" },
];

test("renders tree nodes", () => {
  render(<Tree treeData={mockTreeData} />);
  
  expect(screen.getByText("Parent 1")).toBeInTheDocument();
  expect(screen.getByText("Parent 2")).toBeInTheDocument();
  expect(screen.getByText("Leaf Node")).toBeInTheDocument();
});

test("expands and collapses nodes", async () => {
  const user = userEvent.setup();
  render(<Tree treeData={mockTreeData} />);
  
  const parent1 = screen.getByText("Parent 1");
  const expandButton = parent1.parentElement?.querySelector(".tree-switcher");
  
  // Initially collapsed
  expect(screen.queryByText("Child 1")).not.toBeInTheDocument();
  
  // Click to expand
  if (expandButton) {
    await user.click(expandButton);
  }
  expect(screen.getByText("Child 1")).toBeInTheDocument();
  expect(screen.getByText("Child 2")).toBeInTheDocument();
  
  // Click to collapse
  if (expandButton) {
    await user.click(expandButton);
  }
  expect(screen.queryByText("Child 1")).not.toBeInTheDocument();
});

test("handles node selection", async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  render(<Tree treeData={mockTreeData} onSelect={onSelect} />);
  
  await user.click(screen.getByText("Parent 1"));
  expect(onSelect).toHaveBeenCalledWith(["parent1"], { selected: true, node: expect.any(Object) });
});

test("handles multiple selection", async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  render(<Tree treeData={mockTreeData} multiple onSelect={onSelect} />);
  
  await user.click(screen.getByText("Parent 1"));
  await user.click(screen.getByText("Parent 2"));
  
  expect(onSelect).toHaveBeenCalledWith(["parent1"], expect.any(Object));
  expect(onSelect).toHaveBeenCalledWith(["parent1", "parent2"], expect.any(Object));
});

test("handles checkboxes when checkable", async () => {
  const user = userEvent.setup();
  const onCheck = vi.fn();
  render(<Tree treeData={mockTreeData} checkable onCheck={onCheck} />);
  
  const checkbox = screen.getByLabelText("Check Parent 1");
  await user.click(checkbox);
  
  expect(onCheck).toHaveBeenCalledWith(
    ["parent1", "child1", "child2"], 
    { checked: true, node: expect.any(Object) }
  );
});

test("shows default expanded nodes", () => {
  render(<Tree treeData={mockTreeData} defaultExpandedKeys={["parent1"]} />);
  
  expect(screen.getByText("Child 1")).toBeInTheDocument();
  expect(screen.getByText("Child 2")).toBeInTheDocument();
});

test("shows default selected nodes", () => {
  render(<Tree treeData={mockTreeData} defaultSelectedKeys={["parent1"]} />);
  
  const parent1 = screen.getByText("Parent 1").parentElement;
  expect(parent1).toHaveClass("tree-node-selected");
});

test("shows default checked nodes", () => {
  render(<Tree treeData={mockTreeData} checkable defaultCheckedKeys={["parent1"]} />);
  
  const checkbox = screen.getByLabelText("Check Parent 1") as HTMLInputElement;
  expect(checkbox.checked).toBe(true);
});

test("works in controlled mode", () => {
  const onExpand = vi.fn();
  render(
    <Tree 
      treeData={mockTreeData} 
      expandedKeys={["parent1"]} 
      onExpand={onExpand} 
    />
  );
  
  expect(screen.getByText("Child 1")).toBeInTheDocument();
});

test("handles keyboard navigation", async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  render(<Tree treeData={mockTreeData} onSelect={onSelect} />);
  
  const parent1 = screen.getByText("Parent 1").parentElement;
  parent1?.focus();
  
  await user.keyboard("{Enter}");
  expect(onSelect).toHaveBeenCalledWith(["parent1"], expect.any(Object));
});

test("expands node with arrow right key", async () => {
  const user = userEvent.setup();
  const onExpand = vi.fn();
  render(<Tree treeData={mockTreeData} onExpand={onExpand} />);
  
  const parent1 = screen.getByText("Parent 1").parentElement;
  parent1?.focus();
  
  await user.keyboard("{ArrowRight}");
  expect(onExpand).toHaveBeenCalledWith(["parent1"], expect.any(Object));
});

test("collapses node with arrow left key", async () => {
  const user = userEvent.setup();
  const onExpand = vi.fn();
  render(<Tree treeData={mockTreeData} defaultExpandedKeys={["parent1"]} onExpand={onExpand} />);
  
  const parent1 = screen.getByText("Parent 1").parentElement;
  parent1?.focus();
  
  await user.keyboard("{ArrowLeft}");
  expect(onExpand).toHaveBeenCalledWith([], expect.any(Object));
});

test("handles disabled nodes", async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  const dataWithDisabled = [
    { key: "disabled", title: "Disabled Node", disabled: true },
    { key: "enabled", title: "Enabled Node" },
  ];
  
  render(<Tree treeData={dataWithDisabled} onSelect={onSelect} />);
  
  const disabledNode = screen.getByText("Disabled Node").parentElement;
  expect(disabledNode).toHaveClass("tree-node-disabled");
  expect(disabledNode).toHaveAttribute("aria-disabled", "true");
  
  await user.click(disabledNode!);
  expect(onSelect).not.toHaveBeenCalledWith(["disabled"], expect.any(Object));
});

test("shows icons when enabled", () => {
  const dataWithIcons = [
    { key: "folder", title: "Folder", icon: <span>📁</span> },
  ];
  
  render(<Tree treeData={dataWithIcons} showIcon />);
  expect(screen.getByText("📁")).toBeInTheDocument();
});

test("applies block node styling", () => {
  const { container } = render(<Tree treeData={mockTreeData} blockNode />);
  expect(container.firstChild).toHaveClass("tree-block-node");
});

test("shows line connections", () => {
  const { container } = render(<Tree treeData={mockTreeData} showLine />);
  expect(container.firstChild).toHaveClass("tree-show-line");
});

test("handles nested expansion correctly", async () => {
  const user = userEvent.setup();
  render(<Tree treeData={mockTreeData} defaultExpandedKeys={["parent2"]} />);
  
  expect(screen.getByText("Child 3")).toBeInTheDocument();
  expect(screen.queryByText("Grandchild 1")).not.toBeInTheDocument();
  
  const child3Expander = screen.getByText("Child 3").parentElement?.querySelector(".tree-switcher");
  if (child3Expander) {
    await user.click(child3Expander);
  }
  
  expect(screen.getByText("Grandchild 1")).toBeInTheDocument();
});

test("handles load data functionality", async () => {
  const user = userEvent.setup();
  const loadData = vi.fn().mockResolvedValue(undefined);
  const dataWithLoadable = [
    { key: "loadable", title: "Loadable Node" },
  ];
  
  render(<Tree treeData={dataWithLoadable} loadData={loadData} />);
  
  const expander = screen.getByText("Loadable Node").parentElement?.querySelector(".tree-switcher");
  if (expander) {
    await user.click(expander);
  }
  
  expect(loadData).toHaveBeenCalledWith({ key: "loadable", title: "Loadable Node" });
});

test("shows loading state during data loading", async () => {
  const user = userEvent.setup();
  let resolveLoadData: () => void;
  const loadDataPromise = new Promise<void>((resolve) => {
    resolveLoadData = resolve;
  });
  const loadData = vi.fn().mockReturnValue(loadDataPromise);
  
  const dataWithLoadable = [
    { key: "loadable", title: "Loadable Node" },
  ];
  
  render(<Tree treeData={dataWithLoadable} loadData={loadData} />);
  
  const expander = screen.getByText("Loadable Node").parentElement?.querySelector(".tree-switcher");
  if (expander) {
    await user.click(expander);
  }
  
  expect(expander).toHaveTextContent("...");
  
  resolveLoadData!();
  await loadDataPromise;
});

test("respects node-level checkable and selectable properties", async () => {
  const user = userEvent.setup();
  const onCheck = vi.fn();
  const onSelect = vi.fn();
  
  const dataWithMixedProps = [
    { key: "checkable", title: "Checkable Node", checkable: true },
    { key: "not-checkable", title: "Not Checkable", checkable: false },
    { key: "selectable", title: "Selectable Node", selectable: true },
    { key: "not-selectable", title: "Not Selectable", selectable: false },
  ];
  
  render(
    <Tree 
      treeData={dataWithMixedProps} 
      checkable 
      onCheck={onCheck} 
      onSelect={onSelect} 
    />
  );
  
  // Should have checkbox
  expect(screen.getByLabelText("Check Checkable Node")).toBeInTheDocument();
  // Should not have checkbox
  expect(screen.queryByLabelText("Check Not Checkable")).not.toBeInTheDocument();
  
  // Test non-selectable node
  await user.click(screen.getByText("Not Selectable"));
  expect(onSelect).not.toHaveBeenCalledWith(["not-selectable"], expect.any(Object));
});

test("has proper accessibility attributes", () => {
  render(<Tree treeData={mockTreeData} />);
  
  expect(screen.getByRole("tree")).toBeInTheDocument();
  
  const treeItems = screen.getAllByRole("treeitem");
  expect(treeItems).toHaveLength(3); // Top level nodes
  
  const parent1 = screen.getByText("Parent 1").parentElement;
  expect(parent1).toHaveAttribute("aria-expanded", "false");
});