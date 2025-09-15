import * as React from "react";

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  assignee?: string;
  priority?: "low" | "medium" | "high" | "urgent";
  tags?: string[];
  dueDate?: Date;
  coverImage?: string;
  customContent?: React.ReactNode;
}

export interface KanbanColumn {
  id: string;
  title: string;
  cards: KanbanCard[];
  color?: string;
  limit?: number;
  collapsed?: boolean;
}

export interface KanbanProps extends React.HTMLAttributes<HTMLDivElement> {
  columns: KanbanColumn[];
  onCardMove?: (cardId: string, fromColumnId: string, toColumnId: string, newIndex: number) => void;
  onColumnMove?: (columnId: string, newIndex: number) => void;
  onCardClick?: (card: KanbanCard) => void;
  onCardEdit?: (card: KanbanCard) => void;
  onCardDelete?: (cardId: string) => void;
  onAddCard?: (columnId: string) => void;
  onAddColumn?: () => void;
  cardRender?: (card: KanbanCard) => React.ReactNode;
  columnHeaderRender?: (column: KanbanColumn) => React.ReactNode;
  readonly?: boolean;
  showColumnLimits?: boolean;
  allowColumnCollapse?: boolean;
}

const priorityColors = {
  low: "#52c41a",
  medium: "#faad14", 
  high: "#fa541c",
  urgent: "#f5222d"
};

export const Kanban = React.forwardRef<HTMLDivElement, KanbanProps>(
  ({
    columns,
    onCardMove,
    onColumnMove,
    onCardClick,
    onCardEdit,
    onCardDelete,
    onAddCard,
    onAddColumn,
    cardRender,
    columnHeaderRender,
    readonly = false,
    showColumnLimits = true,
    allowColumnCollapse = false,
    className,
    ...rest
  }, ref) => {
    const [draggedCard, setDraggedCard] = React.useState<{
      card: KanbanCard;
      fromColumnId: string;
    } | null>(null);
    const [draggedColumn, setDraggedColumn] = React.useState<string | null>(null);
    const [dragOverColumn, setDragOverColumn] = React.useState<string | null>(null);
    const [dragOverCardIndex, setDragOverCardIndex] = React.useState<number | null>(null);

    const classes = `kanban ${readonly ? "kanban-readonly" : ""} ${className || ""}`.trim();

    const handleCardDragStart = (e: React.DragEvent, card: KanbanCard, columnId: string) => {
      if (readonly) return;
      
      setDraggedCard({ card, fromColumnId: columnId });
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", card.id);
    };

    const handleCardDragEnd = () => {
      setDraggedCard(null);
      setDragOverColumn(null);
      setDragOverCardIndex(null);
    };

    const handleColumnDragStart = (e: React.DragEvent, columnId: string) => {
      if (readonly) return;
      
      setDraggedColumn(columnId);
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", columnId);
    };

    const handleColumnDragEnd = () => {
      setDraggedColumn(null);
    };

    const handleColumnDragOver = (e: React.DragEvent, columnId: string) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      
      if (draggedCard) {
        setDragOverColumn(columnId);
      }
    };

    const handleCardDragOver = (e: React.DragEvent, columnId: string, cardIndex: number) => {
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = "move";
      
      if (draggedCard) {
        setDragOverColumn(columnId);
        setDragOverCardIndex(cardIndex);
      }
    };

    const handleColumnDrop = (e: React.DragEvent, targetColumnId: string) => {
      e.preventDefault();
      
      if (draggedCard && onCardMove) {
        const targetColumn = columns.find(col => col.id === targetColumnId);
        const newIndex = targetColumn ? targetColumn.cards.length : 0;
        
        onCardMove(
          draggedCard.card.id,
          draggedCard.fromColumnId,
          targetColumnId,
          newIndex
        );
      }
      
      if (draggedColumn && onColumnMove) {
        const targetIndex = columns.findIndex(col => col.id === targetColumnId);
        onColumnMove(draggedColumn, targetIndex);
      }
      
      setDraggedCard(null);
      setDraggedColumn(null);
      setDragOverColumn(null);
      setDragOverCardIndex(null);
    };

    const handleCardDrop = (e: React.DragEvent, targetColumnId: string, targetIndex: number) => {
      e.preventDefault();
      e.stopPropagation();
      
      if (draggedCard && onCardMove) {
        onCardMove(
          draggedCard.card.id,
          draggedCard.fromColumnId,
          targetColumnId,
          targetIndex
        );
      }
      
      setDraggedCard(null);
      setDragOverColumn(null);
      setDragOverCardIndex(null);
    };

    const handleCardClick = (card: KanbanCard) => {
      if (onCardClick) {
        onCardClick(card);
      }
    };

    const handleCardEdit = (e: React.MouseEvent, card: KanbanCard) => {
      e.stopPropagation();
      if (onCardEdit) {
        onCardEdit(card);
      }
    };

    const handleCardDelete = (e: React.MouseEvent, cardId: string) => {
      e.stopPropagation();
      if (onCardDelete) {
        onCardDelete(cardId);
      }
    };

    const formatDate = (date: Date): string => {
      return date.toLocaleDateString();
    };

    const isOverdue = (date: Date): boolean => {
      return date < new Date();
    };

    const renderCard = (card: KanbanCard, columnId: string, index: number) => {
      if (cardRender) {
        return cardRender(card);
      }

      const isDragging = draggedCard?.card.id === card.id;
      const isDragOver = dragOverColumn === columnId && dragOverCardIndex === index;

      return (
        <div
          key={card.id}
          className={`kanban-card ${isDragging ? "kanban-card-dragging" : ""} ${
            isDragOver ? "kanban-card-drag-over" : ""
          }`}
          draggable={!readonly}
          onDragStart={(e) => handleCardDragStart(e, card, columnId)}
          onDragEnd={handleCardDragEnd}
          onDragOver={(e) => handleCardDragOver(e, columnId, index)}
          onDrop={(e) => handleCardDrop(e, columnId, index)}
          onClick={() => handleCardClick(card)}
          role="button"
          tabIndex={0}
          aria-label={`Card: ${card.title}`}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleCardClick(card);
            }
          }}
        >
          {card.coverImage && (
            <div className="kanban-card-cover">
              <img src={card.coverImage} alt="" />
            </div>
          )}
          
          <div className="kanban-card-content">
            <div className="kanban-card-header">
              <h4 className="kanban-card-title">{card.title}</h4>
              {!readonly && (
                <div className="kanban-card-actions">
                  {onCardEdit && (
                    <button
                      type="button"
                      className="kanban-card-action"
                      onClick={(e) => handleCardEdit(e, card)}
                      aria-label="Edit card"
                    >
                      ✏️
                    </button>
                  )}
                  {onCardDelete && (
                    <button
                      type="button"
                      className="kanban-card-action"
                      onClick={(e) => handleCardDelete(e, card.id)}
                      aria-label="Delete card"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              )}
            </div>
            
            {card.description && (
              <p className="kanban-card-description">{card.description}</p>
            )}
            
            {card.customContent && (
              <div className="kanban-card-custom">{card.customContent}</div>
            )}
            
            <div className="kanban-card-footer">
              {card.priority && (
                <span
                  className="kanban-card-priority"
                  style={{ backgroundColor: priorityColors[card.priority] }}
                >
                  {card.priority}
                </span>
              )}
              
              {card.assignee && (
                <div className="kanban-card-assignee" title={card.assignee}>
                  {card.assignee.charAt(0).toUpperCase()}
                </div>
              )}
              
              {card.dueDate && (
                <div
                  className={`kanban-card-due-date ${
                    isOverdue(card.dueDate) ? "kanban-card-overdue" : ""
                  }`}
                >
                  📅 {formatDate(card.dueDate)}
                </div>
              )}
            </div>
            
            {card.tags && card.tags.length > 0 && (
              <div className="kanban-card-tags">
                {card.tags.map(tag => (
                  <span key={tag} className="kanban-card-tag">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    };

    const renderColumn = (column: KanbanColumn, index: number) => {
      const isDragging = draggedColumn === column.id;
      const isDragOver = dragOverColumn === column.id;
      const isOverLimit = column.limit && column.cards.length > column.limit;

      return (
        <div
          key={column.id}
          className={`kanban-column ${isDragging ? "kanban-column-dragging" : ""} ${
            isDragOver ? "kanban-column-drag-over" : ""
          } ${isOverLimit ? "kanban-column-over-limit" : ""} ${
            column.collapsed ? "kanban-column-collapsed" : ""
          }`}
          draggable={!readonly}
          onDragStart={(e) => handleColumnDragStart(e, column.id)}
          onDragEnd={handleColumnDragEnd}
          onDragOver={(e) => handleColumnDragOver(e, column.id)}
          onDrop={(e) => handleColumnDrop(e, column.id)}
          style={{ borderTopColor: column.color }}
        >
          {columnHeaderRender ? columnHeaderRender(column) : (
            <div className="kanban-column-header">
              <div className="kanban-column-title-section">
                <h3 className="kanban-column-title">{column.title}</h3>
                <span className="kanban-column-count">
                  {column.cards.length}
                  {showColumnLimits && column.limit && ` / ${column.limit}`}
                </span>
              </div>
              
              <div className="kanban-column-actions">
                {allowColumnCollapse && (
                  <button
                    type="button"
                    className="kanban-column-action"
                    aria-label={column.collapsed ? "Expand column" : "Collapse column"}
                  >
                    {column.collapsed ? "+" : "−"}
                  </button>
                )}
                
                {onAddCard && !readonly && (
                  <button
                    type="button"
                    className="kanban-column-action"
                    onClick={() => onAddCard(column.id)}
                    aria-label="Add card"
                  >
                    +
                  </button>
                )}
              </div>
            </div>
          )}
          
          {!column.collapsed && (
            <div className="kanban-column-content">
              <div className="kanban-cards">
                {column.cards.map((card, cardIndex) => (
                  <React.Fragment key={card.id}>
                    {draggedCard && 
                     dragOverColumn === column.id && 
                     dragOverCardIndex === cardIndex && (
                      <div className="kanban-card-drop-zone" />
                    )}
                    {renderCard(card, column.id, cardIndex)}
                  </React.Fragment>
                ))}
                
                {draggedCard && 
                 dragOverColumn === column.id && 
                 (dragOverCardIndex === null || dragOverCardIndex >= column.cards.length) && (
                  <div className="kanban-card-drop-zone" />
                )}
              </div>
            </div>
          )}
        </div>
      );
    };

    return (
      <div {...rest} ref={ref} className={classes}>
        <div className="kanban-board">
          {columns.map((column, index) => renderColumn(column, index))}
          
          {onAddColumn && !readonly && (
            <div className="kanban-add-column">
              <button
                type="button"
                className="kanban-add-column-button"
                onClick={onAddColumn}
                aria-label="Add column"
              >
                + Add Column
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }
);
Kanban.displayName = "Kanban";