"use client"

import * as React from "react"
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
  useDraggable,
  useDroppable,
  closestCorners,
} from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable"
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
  renderColumnHeader?: (col: KanbanColumn<T>) => React.ReactNode
}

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
    data: { columnId },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="touch-none">
      {renderItem(item, columnId)}
    </div>
  )
}

export function KanbanBoard<T extends { id: string }>({
  columns,
  renderItem,
  renderDragOverlay,
  onMove,
  renderColumnHeader,
}: KanbanBoardProps<T>) {
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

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
  }

  function handleDragEnd(e: DragEndEvent) {
    setActiveId(null)
    const { active, over } = e
    if (!over) return
    const activeColumnId = active.data.current?.columnId as string
    const overColumnId = (over.data.current?.columnId as string) || (over.id as string)
    if (activeColumnId && overColumnId && activeColumnId !== overColumnId) {
      onMove(active.id as string, activeColumnId, overColumnId)
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none -mx-3 px-3 sm:mx-0 sm:px-0">
        {columns.map((col) => (
          <div
            key={col.id}
            className="flex w-[85vw] max-w-[300px] shrink-0 flex-col rounded-xl bg-muted/30 border border-border/50 sm:w-[300px]"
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
              <div className="flex-1 space-y-2 overflow-y-auto p-2 min-h-[160px] max-h-[calc(100vh-280px)]">
                {col.items.map((item) => (
                  <SortableCard key={item.id} item={item} columnId={col.id} renderItem={renderItem} />
                ))}
                {col.items.length === 0 && (
                  <div className="flex h-20 items-center justify-center rounded-lg border border-dashed border-border/60 text-xs text-muted-foreground">
                    Drop here
                  </div>
                )}
              </div>
            </SortableContext>
          </div>
        ))}
      </div>
      <DragOverlay>
        {activeItem && (renderDragOverlay ? renderDragOverlay(activeItem.item) : renderItem(activeItem.item, activeItem.columnId))}
      </DragOverlay>
    </DndContext>
  )
}
