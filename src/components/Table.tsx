import * as React from "react";

export interface TableColumn<T = any> {
  key: string;
  title: string;
  dataIndex?: keyof T;
  render?: (value: any, record: T, index: number) => React.ReactNode;
  width?: string | number;
  sortable?: boolean;
  align?: "left" | "center" | "right";
  fixed?: "left" | "right";
}

export interface TableProps<T = any> extends React.HTMLAttributes<HTMLDivElement> {
  columns: TableColumn<T>[];
  data: T[];
  loading?: boolean;
  emptyText?: string;
  variant?: "default" | "striped" | "bordered";
  size?: "sm" | "md" | "lg";
  sticky?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSort?: (key: string, order: "asc" | "desc") => void;
  rowSelection?: {
    selectedRowKeys?: string[];
    onChange?: (selectedKeys: string[], selectedRows: T[]) => void;
    getCheckboxProps?: (record: T) => { disabled?: boolean };
  };
  pagination?: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
  };
  expandable?: {
    expandedRowKeys?: string[];
    onExpand?: (expanded: boolean, record: T) => void;
    expandedRowRender?: (record: T) => React.ReactNode;
  };
  rowKey?: string | ((record: T) => string);
}

const classesByVariant: Record<NonNullable<TableProps["variant"]>, string> = {
  default: "table-default",
  striped: "table-striped",
  bordered: "table-bordered",
};

const classesBySize: Record<NonNullable<TableProps["size"]>, string> = {
  sm: "table-sm",
  md: "table-md",
  lg: "table-lg",
};

export const Table = <T extends Record<string, any>>({
  columns,
  data,
  loading = false,
  emptyText = "No data",
  variant = "default",
  size = "md",
  sticky = false,
  sortBy,
  sortOrder,
  onSort,
  rowSelection,
  pagination,
  expandable,
  rowKey = "id",
  className,
  ...rest
}: TableProps<T>) => {
  const [internalSortBy, setInternalSortBy] = React.useState<string | undefined>(sortBy);
  const [internalSortOrder, setInternalSortOrder] = React.useState<"asc" | "desc">("asc");

  const classes = `table-container ${classesByVariant[variant]} ${classesBySize[size]} ${
    sticky ? "table-sticky" : ""
  } ${className || ""}`.trim();

  const getRowKey = (record: T, index: number): string => {
    if (typeof rowKey === "function") {
      return rowKey(record);
    }
    return record[rowKey] || index.toString();
  };

  const handleSort = (columnKey: string) => {
    const newOrder = 
      internalSortBy === columnKey && internalSortOrder === "asc" ? "desc" : "asc";
    
    setInternalSortBy(columnKey);
    setInternalSortOrder(newOrder);
    
    if (onSort) {
      onSort(columnKey, newOrder);
    }
  };

  const handleRowSelect = (recordKey: string, selected: boolean, record: T) => {
    if (!rowSelection?.onChange) return;
    
    const currentSelected = rowSelection.selectedRowKeys || [];
    const newSelected = selected
      ? [...currentSelected, recordKey]
      : currentSelected.filter(key => key !== recordKey);
    
    const selectedRows = data.filter(item => 
      newSelected.includes(getRowKey(item, data.indexOf(item)))
    );
    
    rowSelection.onChange(newSelected, selectedRows);
  };

  const handleSelectAll = (selected: boolean) => {
    if (!rowSelection?.onChange) return;
    
    const selectableRows = data.filter((record, index) => {
      const checkboxProps = rowSelection.getCheckboxProps?.(record);
      return !checkboxProps?.disabled;
    });
    
    const newSelected = selected 
      ? selectableRows.map((record, index) => getRowKey(record, index))
      : [];
    
    rowSelection.onChange(newSelected, selected ? selectableRows : []);
  };

  const handleExpand = (record: T, expanded: boolean) => {
    if (expandable?.onExpand) {
      expandable.onExpand(expanded, record);
    }
  };

  const isRowSelected = (record: T, index: number): boolean => {
    const key = getRowKey(record, index);
    return rowSelection?.selectedRowKeys?.includes(key) || false;
  };

  const isRowExpanded = (record: T, index: number): boolean => {
    const key = getRowKey(record, index);
    return expandable?.expandedRowKeys?.includes(key) || false;
  };

  const isAllSelected = (): boolean => {
    if (!rowSelection?.selectedRowKeys) return false;
    const selectableRows = data.filter((record) => {
      const checkboxProps = rowSelection.getCheckboxProps?.(record);
      return !checkboxProps?.disabled;
    });
    return selectableRows.length > 0 && 
           selectableRows.every((record, index) => isRowSelected(record, index));
  };

  const isIndeterminate = (): boolean => {
    if (!rowSelection?.selectedRowKeys) return false;
    const selectedCount = data.filter((record, index) => isRowSelected(record, index)).length;
    return selectedCount > 0 && selectedCount < data.length;
  };

  const renderCell = (column: TableColumn<T>, record: T, index: number) => {
    if (column.render) {
      return column.render(
        column.dataIndex ? record[column.dataIndex] : undefined,
        record,
        index
      );
    }
    return column.dataIndex ? record[column.dataIndex] : "";
  };

  const getSortIcon = (columnKey: string) => {
    if (internalSortBy !== columnKey) return "↕";
    return internalSortOrder === "asc" ? "↑" : "↓";
  };

  return (
    <div {...rest} className={classes}>
      {loading && (
        <div className="table-loading" role="status" aria-label="Loading">
          Loading...
        </div>
      )}
      
      <div className="table-wrapper">
        <table className="table" role="table">
          <thead className="table-header">
            <tr>
              {rowSelection && (
                <th className="table-cell table-selection-cell">
                  <input
                    type="checkbox"
                    checked={isAllSelected()}
                    ref={(input) => {
                      if (input) input.indeterminate = isIndeterminate();
                    }}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    aria-label="Select all rows"
                  />
                </th>
              )}
              
              {expandable && (
                <th className="table-cell table-expand-cell" />
              )}
              
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`table-cell table-header-cell ${
                    column.align ? `table-align-${column.align}` : ""
                  } ${column.sortable ? "table-sortable" : ""}`}
                  style={{ width: column.width }}
                  onClick={column.sortable ? () => handleSort(column.key) : undefined}
                  role="columnheader"
                  aria-sort={
                    column.sortable && internalSortBy === column.key
                      ? internalSortOrder === "asc" ? "ascending" : "descending"
                      : undefined
                  }
                >
                  <div className="table-header-content">
                    {column.title}
                    {column.sortable && (
                      <span className="table-sort-icon" aria-hidden="true">
                        {getSortIcon(column.key)}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          
          <tbody className="table-body">
            {data.length === 0 ? (
              <tr>
                <td
                  className="table-cell table-empty"
                  colSpan={
                    columns.length + 
                    (rowSelection ? 1 : 0) + 
                    (expandable ? 1 : 0)
                  }
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              data.map((record, index) => {
                const key = getRowKey(record, index);
                const selected = isRowSelected(record, index);
                const expanded = isRowExpanded(record, index);
                
                return (
                  <React.Fragment key={key}>
                    <tr className={`table-row ${selected ? "table-row-selected" : ""}`}>
                      {rowSelection && (
                        <td className="table-cell table-selection-cell">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={(e) => handleRowSelect(key, e.target.checked, record)}
                            disabled={rowSelection.getCheckboxProps?.(record)?.disabled}
                            aria-label={`Select row ${index + 1}`}
                          />
                        </td>
                      )}
                      
                      {expandable && (
                        <td className="table-cell table-expand-cell">
                          {expandable.expandedRowRender && (
                            <button
                              type="button"
                              className="table-expand-button"
                              onClick={() => handleExpand(record, !expanded)}
                              aria-label={expanded ? "Collapse row" : "Expand row"}
                              aria-expanded={expanded}
                            >
                              {expanded ? "−" : "+"}
                            </button>
                          )}
                        </td>
                      )}
                      
                      {columns.map((column) => (
                        <td
                          key={column.key}
                          className={`table-cell table-data-cell ${
                            column.align ? `table-align-${column.align}` : ""
                          }`}
                          style={{ width: column.width }}
                        >
                          {renderCell(column, record, index)}
                        </td>
                      ))}
                    </tr>
                    
                    {expandable?.expandedRowRender && expanded && (
                      <tr className="table-expanded-row">
                        <td
                          className="table-cell table-expanded-content"
                          colSpan={
                            columns.length + 
                            (rowSelection ? 1 : 0) + 
                            (expandable ? 1 : 0)
                          }
                        >
                          {expandable.expandedRowRender(record)}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      
      {pagination && (
        <div className="table-pagination">
          <button
            type="button"
            disabled={pagination.current === 1}
            onClick={() => pagination.onChange(pagination.current - 1, pagination.pageSize)}
          >
            Previous
          </button>
          <span>
            Page {pagination.current} of {Math.ceil(pagination.total / pagination.pageSize)}
          </span>
          <button
            type="button"
            disabled={pagination.current >= Math.ceil(pagination.total / pagination.pageSize)}
            onClick={() => pagination.onChange(pagination.current + 1, pagination.pageSize)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

Table.displayName = "Table";