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
  useDroppable,
  closestCorners,
} from "@dnd-kit/core"
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  sortableKeyboardCoordinates,
  arrayMove,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical } from "lucide-react"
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
  /** When true, cards use a dedicated drag handle instead of the whole card being draggable */
  useDragHandle?: boolean
}

// ---- Droppable column wrapper ----
const DroppableColumn = React.memo(function DroppableColumn({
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
        "transition-all duration-200",
        isOver && canDrop && "ring-2 ring-primary/30 ring-inset rounded-xl bg-primary/[0.02]"
      )}
    >
      {children}
    </div>
  )
})

// ---- Sortable card wrapper ----
function SortableCard<T extends { id: string }>({
  item,
  columnId,
  renderItem,
  useDragHandle,
}: {
  item: T
  columnId: string
  renderItem: (item: T, columnId: string) => React.ReactNode
  useDragHandle?: boolean
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging, setActivatorNodeRef } = useSortable({
    id: item.id,
    data: { columnId, type: "card" },
  })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: transition || "transform 180ms cubic-bezier(0.2, 0, 0, 1)",
    opacity: isDragging ? 0.35 : 1,
  }

  // If using a drag handle, only the handle gets listeners
  const cardProps = useDragHandle
    ? { ref: setNodeRef, style, ...attributes }
    : { ref: setNodeRef, style, ...attributes, ...listeners }

  return (
    <div
      {...cardProps}
      className={cn(
        "touch-none select-none relative group/card",
        isDragging && "z-50"
      )}
    >
      {/* Drag handle overlay — appears on hover, uses activator ref */}
      {useDragHandle && (
        <button
          ref={setActivatorNodeRef}
          {...listeners}
          className="absolute -left-0.5 top-1/2 -translate-y-1/2 z-10 flex h-6 w-4 cursor-grab items-center justify-center rounded text-muted-foreground/40 opacity-0 transition-opacity hover:text-muted-foreground hover:bg-muted group-hover/card:opacity-100 active:cursor-grabbing"
          aria-label="Drag to reorder"
          tabIndex={-1}
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
      )}
      {renderItem(item, columnId)}
    </div>
  )
}

// ---- Animated drop placeholder ----
function DropPlaceholder() {
  return (
    <div className="rounded-lg border-2 border-dashed border-primary/50 bg-primary/10 animate-pulse h-20 flex items-center justify-center">
      <span className="text-[10px] font-semibold text-primary/70">Drop here</span>
    </div>
  )
}

// ---- Empty column placeholder ----
function EmptyColumn() {
  return (
    <div className="flex h-20 items-center justify-center rounded-lg border border-dashed border-border/60 text-xs text-muted-foreground">
      Drop here
    </div>
  )
}

// ---- Custom collision detection ----
// Uses pointerWithin first (most accurate for pointer/touch), falls back to rectIntersection,
// then closestCorners as last resort. Returns only the first collision to prevent duplicate drops.
function customCollisionDetection(args: Parameters<typeof pointerWithin>[0]) {
  const pointerCollisions = pointerWithin(args)
  if (pointerCollisions.length > 0) return [pointerCollisions[0]]

  const rectCollisions = rectIntersection(args)
  if (rectCollisions.length > 0) return [rectCollisions[0]]

  const cornerCollisions = closestCorners(args)
  if (cornerCollisions.length > 0) return [cornerCollisions[0]]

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
  useDragHandle = false,
}: KanbanBoardProps<T>) {
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [overColumnId, setOverColumnId] = React.useState<string | null>(null)

  // Sensors: Pointer (desktop), Touch (mobile), Keyboard (a11y)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // Find the active item and its column — computed on demand, no memoization needed
  const activeItem = (() => {
    if (!activeId) return null
    for (const col of columns) {
      const found = col.items.find((i) => i.id === activeId)
      if (found) return { item: found, columnId: col.id }
    }
    return null
  })()

  function handleDragStart(e: DragStartEvent) {
    setActiveId(e.active.id as string)
    const colId = e.active.data.current?.columnId as string
    setOverColumnId(colId)
  }

  function handleDragOver(e: DragOverEvent) {
    const { over } = e
    if (!over) return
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
    let targetColId = over.data.current?.columnId as string | undefined

    // If dropped on a column droppable (empty area), use that column id
    if (!targetColId && over.data.current?.type === "column") {
      targetColId = over.id as string
    }

    if (!activeColumnId || !targetColId) return

    // Same column — handle reorder
    if (activeColumnId === targetColId) {
      if (active.id !== over.id && onReorder) {
        const col = columns.find(c => c.id === activeColumnId)
        if (col) {
          const oldIndex = col.items.findIndex(i => i.id === active.id)
          const newIndex = col.items.findIndex(i => i.id === over.id)
          if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
            const newOrder = arrayMove(col.items, oldIndex, newIndex).map(i => i.id)
            onReorder(activeColumnId, newOrder)
          }
        }
      }
      return
    }

    // Different column — move the item
    onMove(active.id as string, activeColumnId, targetColId)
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
        threshold: { x: 0.15, y: 0.15 },
        acceleration: 25,
        interval: 8,
      }}
    >
      <div className={cn(
        "flex gap-3 overflow-x-auto overflow-y-hidden pb-2 scrollbar-none -mx-3 px-3 sm:mx-0 sm:px-0",
        className
      )}>
        {columns.map((col) => {
          const isOverThis = overColumnId === col.id && activeId !== null
          return (
            <DroppableColumn key={col.id} id={col.id} isOver={isOverThis} canDrop={!!activeId}>
              <div
                className="flex w-[85vw] max-w-[300px] shrink-0 flex-col rounded-xl bg-muted/30 border border-border/50 sm:w-[300px] transition-all duration-200"
                style={{
                  borderColor: isOverThis ? "oklch(0.62 0.15 162 / 0.4)" : undefined,
                  boxShadow: isOverThis ? "0 0 0 1px oklch(0.62 0.15 162 / 0.15), 0 4px 12px -4px oklch(0.62 0.15 162 / 0.1)" : undefined,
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
                  {/* Scrollable card container — auto-scrolls when dragging near edges */}
                  <div className="flex-1 space-y-2 overflow-y-auto overflow-x-hidden p-2 min-h-[160px] max-h-[calc(100vh-300px)] transition-colors scrollbar-thin">
                    {col.items.map((item) => (
                      <SortableCard
                        key={item.id}
                        item={item}
                        columnId={col.id}
                        renderItem={renderItem}
                        useDragHandle={useDragHandle}
                      />
                    ))}
                    {/* Drop placeholder when hovering over empty column */}
                    {isOverThis && col.items.length === 0 && <DropPlaceholder />}
                    {/* Empty state when not dragging */}
                    {col.items.length === 0 && !isOverThis && <EmptyColumn />}
                  </div>
                </SortableContext>
              </div>
            </DroppableColumn>
          )
        })}
      </div>
      <DragOverlay
        dropAnimation={{
          duration: 200,
          easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)",
        }}
      >
        {activeItem ? (
          <div
            className="rotate-1 scale-105 opacity-95 shadow-2xl cursor-grabbing pointer-events-none"
            style={{ width: 280 }}
          >
            {renderDragOverlay ? renderDragOverlay(activeItem.item) : renderItem(activeItem.item, activeItem.columnId)}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
