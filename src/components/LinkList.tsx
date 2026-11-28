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
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`flex flex-wrap items-center gap-x-2 gap-y-2 rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm sm:gap-3 sm:p-4 ${isDragging ? "opacity-50" : ""}`}>
      <button {...attributes} {...listeners} aria-label="Kéo để sắp xếp" className="hidden cursor-grab touch-none text-neutral-400 sm:block">⋮⋮</button>
      <div className="flex flex-col sm:hidden">
        <button onClick={() => onMove(item.id, -1)} disabled={isFirst} aria-label="Lên" className="flex min-h-11 min-w-11 items-center justify-center rounded-lg py-2 disabled:opacity-30">▲</button>
        <button onClick={() => onMove(item.id, 1)} disabled={isLast} aria-label="Xuống" className="flex min-h-11 min-w-11 items-center justify-center rounded-lg py-2 disabled:opacity-30">▼</button>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">{item.isPinned ? "📌 " : ""}{item.title}</p>
        <p className="truncate text-sm text-neutral-500">{item.subtitle} · {item.clicks} nhấp</p>
      </div>
      {/* Công tắc: nút bọc ngoài đạt 44px, track giữ nguyên kích thước */}
      <button role="switch" aria-checked={item.isVisible} onClick={() => onToggle(item.id, !item.isVisible)} aria-label={item.isVisible ? "Ẩn liên kết" : "Hiện liên kết"}
        className="flex min-h-11 min-w-14 shrink-0 items-center justify-center">
        <span className={`flex h-7 w-12 rounded-full p-1 transition ${item.isVisible ? "bg-[#4E8A9B]" : "bg-neutral-300"}`}>
          <span className={`block h-5 w-5 rounded-full bg-white transition ${item.isVisible ? "translate-x-5" : ""}`} />
        </span>
      </button>
      {/* Mobile: nút Sửa/Xóa xuống hàng riêng, căn phải — tiêu đề có chỗ thở */}
      <div className="flex basis-full justify-end gap-2 sm:basis-auto sm:justify-start">
        <button onClick={() => onEdit(item)} className="flex min-h-11 items-center rounded-full border border-neutral-200 bg-white px-3.5 py-2.5 text-sm font-bold shadow-sm transition hover:border-[#4E8A9B]/50 hover:text-[#3E7282]">Sửa</button>
        <button onClick={() => onDelete(item.id)} aria-label="Xóa" className="flex min-h-11 items-center rounded-full border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-bold text-red-600 shadow-sm transition hover:bg-red-100">Xóa</button>
      </div>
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
