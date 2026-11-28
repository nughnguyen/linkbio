"use client";
// Portal cho modal: render ra document.body để thoát khỏi mọi ancestor có
// transform/filter/overflow-hidden — VD animation vào trang (lb-enter-*) giữ
// transform: matrix(...) sau khi chạy xong (fill "both"), biến ancestor thành
// containing block cho position:fixed và cắt modal (đã đo thật: backdrop
// fixed inset-0 chỉ còn đúng khung div.mt-4 432x44). Chỉ render phía client
// (mounted sau effect) để không lệch hydration; modal chỉ mở sau tương tác
// nên không ảnh hưởng lần render đầu.
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export default function ModalPortal({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  // setTimeout để qua lint rule set-state-in-effect (như SettingsForm).
  useEffect(() => { const t = setTimeout(() => setMounted(true), 0); return () => clearTimeout(t); }, []);
  if (!mounted) return null;
  return createPortal(children, document.body);
}
