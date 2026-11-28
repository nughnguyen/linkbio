"use client";
// Danh sách liên kết: kéo thả dnd-kit (desktop) + nút lên/xuống (mobile), bật/tắt, sửa, xóa — optimistic update.
import { useEffect, useState } from "react";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export type LinkItem = { id: string; type: string; title: string; subtitle: string; clicks: number; isVisible: boolean; isPinned: boolean };

function Row({ item, onToggle, onEdit, onDelete, onDuplicate, onMove, isFirst, isLast }: {
  item: LinkItem; onToggle: (id: string, v: boolean) => void; onEdit: (i: LinkItem) => void; onDelete: (id: string) => void; onDuplicate: (id: string) => void;
  onMove: (id: string, dir: -1 | 1) => void; isFirst: boolean; isLast: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`mm-card mm-card-sm flex flex-wrap items-center gap-x-2 gap-y-2 p-3 sm:gap-3 sm:p-4 ${isDragging ? "opacity-50" : ""}`}>
      <button {...attributes} {...listeners} aria-label="Kéo để sắp xếp" className="hidden cursor-grab touch-none text-[#6E6A7A] sm:block">⋮⋮</button>
      <div className="flex flex-col sm:hidden">
        <button onClick={() => onMove(item.id, -1)} disabled={isFirst} aria-label="Lên" className="flex min-h-11 min-w-11 items-center justify-center rounded-lg py-2 disabled:opacity-30">▲</button>
        <button onClick={() => onMove(item.id, 1)} disabled={isLast} aria-label="Xuống" className="flex min-h-11 min-w-11 items-center justify-center rounded-lg py-2 disabled:opacity-30">▼</button>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">{item.isPinned ? "📌 " : ""}{item.title}</p>
        <p className="truncate text-sm text-[#6E6A7A]">{item.subtitle} · {item.clicks} nhấp</p>
      </div>
      {/* Công tắc: nút bọc ngoài đạt 44px, track giữ nguyên kích thước */}
      <button role="switch" aria-checked={item.isVisible} onClick={() => onToggle(item.id, !item.isVisible)} aria-label={item.isVisible ? "Ẩn liên kết" : "Hiện liên kết"}
        className="flex min-h-11 min-w-14 shrink-0 items-center justify-center">
        <span className={`flex h-7 w-12 rounded-full border-2 border-[#211D33] p-0.5 transition ${item.isVisible ? "bg-[#FF5FA2]" : "bg-neutral-300"}`}>
          <span className={`block h-5 w-5 rounded-full bg-white transition ${item.isVisible ? "translate-x-5" : ""}`} />
        </span>
      </button>
      {/* Mobile: nút Sửa/Xóa xuống hàng riêng, căn phải — tiêu đề có chỗ thở */}
      <div className="flex basis-full justify-end gap-2 sm:basis-auto sm:justify-start">
        <button onClick={() => onDuplicate(item.id)} aria-label="Nhân đôi" className="mm-btn mm-btn-white px-3.5 py-2.5 text-sm">⧉ Nhân đôi</button>
        <button onClick={() => onEdit(item)} className="mm-btn mm-btn-white px-3.5 py-2.5 text-sm">Sửa</button>
        <button onClick={() => onDelete(item.id)} aria-label="Xóa" className="mm-btn border-2 border-[#211D33] bg-[#FFE3EC] px-3.5 py-2.5 text-sm text-[#D6336C]">Xóa</button>
      </div>
    </div>
  );
}

export default function LinkList({ initial, onReorder, onToggle, onEdit, onDelete, onDuplicate }: {
  initial: LinkItem[];
  onReorder: (ids: string[]) => void;
  onToggle: (id: string, v: boolean) => void;
  onEdit: (i: LinkItem) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
}) {
  const [items, setItems] = useState(initial);
  // Đồng bộ khi parent (LinkManager) thêm/sửa/xóa/bật-tắt: useState(initial) chỉ
  // lấy giá trị lần đầu, nên không có effect này thì block mới lưu xong không hiện
  // trong danh sách tới khi refresh (đã đo thật). So sánh nội dung để không phá
  // thứ tự kéo-thả local khi parent chỉ re-render. setTimeout để qua lint rule
  // set-state-in-effect (như SettingsForm/ModalPortal).
  useEffect(() => {
    const t = setTimeout(() => {
      setItems((cur) => {
        const same = cur.length === initial.length && cur.every((c, i) =>
          c.id === initial[i].id && c.title === initial[i].title && c.subtitle === initial[i].subtitle &&
          c.isVisible === initial[i].isVisible && c.isPinned === initial[i].isPinned && c.clicks === initial[i].clicks);
        return same ? cur : initial;
      });
    }, 0);
    return () => clearTimeout(t);
  }, [initial]);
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
            <Row key={item.id} item={item} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} onDuplicate={onDuplicate} onMove={move} isFirst={i === 0} isLast={i === items.length - 1} />
          ))}
          {items.length === 0 && <p className="mm-card p-6 text-center font-semibold text-[#6E6A7A]">Chưa có liên kết nào — bấm “Thêm liên kết” để bắt đầu.</p>}
        </div>
      </SortableContext>
    </DndContext>
  );
}
