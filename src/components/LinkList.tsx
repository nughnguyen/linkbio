"use client";
// Danh sách liên kết: kéo thả dnd-kit (desktop) + nút lên/xuống (mobile), bật/tắt, sửa, xóa — optimistic update.
import { useState } from "react";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export type LinkItem = { id: string; type: string; title: string; subtitle: string; clicks: number; isVisible: boolean; isPinned: boolean };

function Row({ item, onToggle, onEdit, onDelete, onMove, isFirst, isLast }: {
  item: LinkItem; onToggle: (id: string, v: boolean) => void; onEdit: (i: LinkItem) => void; onDelete: (id: string) => void;
  onMove: (id: string, dir: -1 | 1) => void; isFirst: boolean; isLast: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`flex items-center gap-3 border-2 border-black bg-white p-4 shadow-[3px_3px_0_#000] ${isDragging ? "opacity-50" : ""}`}>
      <button {...attributes} {...listeners} aria-label="Kéo để sắp xếp" className="hidden cursor-grab touch-none text-neutral-400 sm:block">⋮⋮</button>
      <div className="flex flex-col sm:hidden">
        <button onClick={() => onMove(item.id, -1)} disabled={isFirst} aria-label="Lên" className="px-1 disabled:opacity-30">▲</button>
        <button onClick={() => onMove(item.id, 1)} disabled={isLast} aria-label="Xuống" className="px-1 disabled:opacity-30">▼</button>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">{item.isPinned ? "📌 " : ""}{item.title}</p>
        <p className="truncate text-sm text-neutral-500">{item.subtitle} · {item.clicks} nhấp</p>
      </div>
      <button onClick={() => onEdit(item)} className="border-2 border-black bg-white px-3 py-1.5 text-sm font-bold shadow-[2px_2px_0_#000]">Sửa</button>
      <button onClick={() => onDelete(item.id)} aria-label="Xóa" className="border-2 border-black bg-red-100 px-3 py-1.5 text-sm font-bold text-red-600 shadow-[2px_2px_0_#000]">Xóa</button>
      <button role="switch" aria-checked={item.isVisible} onClick={() => onToggle(item.id, !item.isVisible)}
        className={`h-7 w-12 shrink-0 rounded-full p-1 transition ${item.isVisible ? "bg-violet-600" : "bg-neutral-300"}`}>
        <span className={`block h-5 w-5 rounded-full bg-white transition ${item.isVisible ? "translate-x-5" : ""}`} />
      </button>
    </div>
  );
}

export default function LinkList({ initial, onReorder, onToggle, onEdit, onDelete }: {
  initial: LinkItem[];
  onReorder: (ids: string[]) => void;
  onToggle: (id: string, v: boolean) => void;
  onEdit: (i: LinkItem) => void;
  onDelete: (id: string) => void;
}) {
  const [items, setItems] = useState(initial);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const next = arrayMove(items, items.findIndex((i) => i.id === active.id), items.findIndex((i) => i.id === over.id));
    setItems(next);
    onReorder(next.map((i) => i.id));
  };
  const move = (id: string, dir: -1 | 1) => {
    const idx = items.findIndex((i) => i.id === id);
    const to = idx + dir;
    if (to < 0 || to >= items.length) return;
    const next = arrayMove(items, idx, to);
    setItems(next);
    onReorder(next.map((i) => i.id));
  };
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {items.map((item, i) => (
            <Row key={item.id} item={item} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} onMove={move} isFirst={i === 0} isLast={i === items.length - 1} />
          ))}
          {items.length === 0 && <p className="rounded-2xl bg-white p-6 text-center text-neutral-500">Chưa có liên kết nào — bấm “Thêm liên kết” để bắt đầu.</p>}
        </div>
      </SortableContext>
    </DndContext>
  );
}
