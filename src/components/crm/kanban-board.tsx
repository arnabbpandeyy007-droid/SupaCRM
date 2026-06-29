"use client"

import * as React from "react"
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
  type DragOverEvent,
  pointerWithin,
  rectIntersection,
  getFirstCollision,
  useDroppable,
} from "@dnd-kit/core"
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  sortableKeyboardCoordinates,
  arrayMove,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { cn } from "@/lib/utils"

export interface KanbanColumn<T> {
  id: string
  title: string
  color?: string
  items: T[]
}

interface KanbanBoardProps<T extends { id: string }> {
  columns: KanbanColumn<T>[]
  renderItem: (item: T, columnId: string) => React.ReactNode
  renderDragOverlay?: (item: T) => React.ReactNode
  onMove: (itemId: string, fromColumn: string, toColumn: string) => void
  onReorder?: (columnId: string, newOrder: string[]) => void
  renderColumnHeader?: (col: KanbanColumn<T>) => React.ReactNode
  className?: string
}

// ---- Droppable column wrapper ----
function DroppableColumn({
  id,
  isOver,
  canDrop,
  children,
}: {
  id: string
  isOver: boolean
  canDrop: boolean
  children: React.ReactNode
}) {
  const { setNodeRef } = useDroppable({ id, data: { type: "column", columnId: id } })
  return (
    <div
      ref={setNodeRef}
      className={cn(
        "transition-colors duration-150",
        isOver && canDrop && "bg-primary/5 ring-2 ring-primary/20 ring-inset rounded-xl"
      )}
    >
      {children}
    </div>
  )
}

// ---- Sortable card with animated placeholder ----
function SortableCard<T extends { id: string }>({
  item,
  columnId,
  renderItem,
}: {
  item: T
  columnId: string
  renderItem: (item: T, columnId: string) => React.ReactNode
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    data: { columnId, type: "card" },
  })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: transition || "transform 200ms cubic-bezier(0.2, 0, 0, 1)",
    opacity: isDragging ? 0.3 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "touch-none select-none",
        isDragging && "z-50"
      )}
    >
      {renderItem(item, columnId)}
    </div>
  )
}

// ---- Animated drop placeholder ----
function DropPlaceholder() {
  return (
    <div className="rounded-lg border-2 border-dashed border-primary/40 bg-primary/5 animate-pulse h-16 flex items-center justify-center">
      <span className="text-[10px] font-medium text-primary/60">Drop here</span>
    </div>
  )
}

// ---- Custom collision detection: pointer within, fallback to rect intersection ----
function customCollisionDetection(args: Parameters<typeof pointerWithin>[0]) {
  // First try pointer-within (most accurate for pointer/touch)
  const pointerCollisions = pointerWithin(args)
  if (pointerCollisions.length > 0) return pointerCollisions

  // Fallback to rect intersection
  const rectCollisions = rectIntersection(args)
  if (rectCollisions.length > 0) {
    // Return only the first collision to avoid ambiguous drops
    return [getFirstCollision(rectCollisions, "center")]
  }

  return []
}

export function KanbanBoard<T extends { id: string }>({
  columns,
  renderItem,
  renderDragOverlay,
  onMove,
  onReorder,
  renderColumnHeader,
  className,
}: KanbanBoardProps<T>) {
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [overColumnId, setOverColumnId] = React.useState<string | null>(null)

  // Sensors: Pointer (desktop), Touch (mobile), Keyboard (a11y)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 }, // 8px movement before drag starts — prevents accidental clicks
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 8 }, // 200ms long-press for touch — prevents scroll interference
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // Find the active item and its column
  const activeItem = (() => {
    if (!activeId) return null
    for (const col of columns) {
      const found = col.items.find((i) => i.id === activeId)
      if (found) return { item: found, columnId: col.id }
    }
    return null
  })()

  // Track the column we're hovering over for drop highlighting
  function handleDragStart(e: DragStartEvent) {
    setActiveId(e.active.id as string)
    const colId = e.active.data.current?.columnId as string
    setOverColumnId(colId)
  }

  function handleDragOver(e: DragOverEvent) {
    const { over } = e
    if (!over) return
    // Determine the target column — either from the card we're over, or the column itself
    let targetCol = over.data.current?.columnId as string | undefined
    if (!targetCol && over.data.current?.type === "column") {
      targetCol = over.id as string
    }
    if (targetCol && targetCol !== overColumnId) {
      setOverColumnId(targetCol)
    }
  }

  function handleDragEnd(e: DragEndEvent) {
    const { active, over } = e
    setActiveId(null)
    setOverColumnId(null)

    if (!over) return

    const activeColumnId = active.data.current?.columnId as string
    let overColumnId = over.data.current?.columnId as string | undefined

    // If dropped on a column droppable (empty area), use that column id
    if (!overColumnId && over.data.current?.type === "column") {
      overColumnId = over.id as string
    }

    if (!activeColumnId || !overColumnId) return

    // Same column — handle reorder
    if (activeColumnId === overColumnId) {
      if (active.id !== over.id && onReorder) {
        const col = columns.find(c => c.id === activeColumnId)
        if (col) {
          const oldIndex = col.items.findIndex(i => i.id === active.id)
          const newIndex = col.items.findIndex(i => i.id === over.id)
          if (oldIndex !== -1 && newIndex !== -1) {
            const newOrder = arrayMove(col.items, oldIndex, newIndex).map(i => i.id)
            onReorder(activeColumnId, newOrder)
          }
        }
      }
      return
    }

    // Different column — move the item
    onMove(active.id as string, activeColumnId, overColumnId)
  }

  function handleDragCancel() {
    setActiveId(null)
    setOverColumnId(null)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={customCollisionDetection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
      autoScroll={{
        threshold: { x: 0.2, y: 0.2 },
        acceleration: 20,
        interval: 10,
      }}
    >
      <div className={cn(
        "flex gap-3 overflow-x-auto pb-2 scrollbar-none -mx-3 px-3 sm:mx-0 sm:px-0",
        className
      )}>
        {columns.map((col) => {
          const isOverThis = overColumnId === col.id && activeId !== null
          return (
            <DroppableColumn key={col.id} id={col.id} isOver={isOverThis} canDrop={!!activeId}>
              <div className="flex w-[85vw] max-w-[300px] shrink-0 flex-col rounded-xl bg-muted/30 border border-border/50 sm:w-[300px] transition-all duration-200"
                style={{
                  borderColor: isOverThis ? "oklch(0.62 0.15 162 / 0.4)" : undefined,
                  boxShadow: isOverThis ? "0 0 0 1px oklch(0.62 0.15 162 / 0.2)" : undefined,
                }}
              >
                {renderColumnHeader ? (
                  renderColumnHeader(col)
                ) : (
                  <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/50">
                    <div className="flex items-center gap-2">
                      {col.color && <span className={cn("h-2 w-2 rounded-full", col.color)} />}
                      <span className="text-sm font-semibold">{col.title}</span>
                    </div>
                    <span className="text-xs text-muted-foreground tabular-nums">{col.items.length}</span>
                  </div>
                )}
                <SortableContext items={col.items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
                  <div className="flex-1 space-y-2 overflow-y-auto p-2 min-h-[160px] max-h-[calc(100vh-280px)] transition-colors">
                    {col.items.map((item) => (
                      <SortableCard key={item.id} item={item} columnId={col.id} renderItem={renderItem} />
                    ))}
                    {/* Show drop placeholder when dragging over an empty or end of list */}
                    {isOverThis && col.items.length === 0 && <DropPlaceholder />}
                    {col.items.length === 0 && !isOverThis && (
                      <div className="flex h-20 items-center justify-center rounded-lg border border-dashed border-border/60 text-xs text-muted-foreground">
                        Drop here
                      </div>
                    )}
                  </div>
                </SortableContext>
              </div>
            </DroppableColumn>
          )
        })}
      </div>
      <DragOverlay
        dropAnimation={{
          duration: 250,
          easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)",
        }}
      >
        {activeItem ? (
          <div className="rotate-2 scale-105 opacity-90 shadow-2xl cursor-grabbing">
            {renderDragOverlay ? renderDragOverlay(activeItem.item) : renderItem(activeItem.item, activeItem.columnId)}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
