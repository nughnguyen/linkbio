"use client";
// Đồng bộ live: dashboard sửa block ở tab khác → trang công khai tự tải lại
// nội dung mới mà không cần F5. Nghe BroadcastChannel "linkbio-blocks" (cùng
// trình duyệt, tức thì) + lưới an toàn refresh khi tab hiện lại/focus.
// router.refresh() chỉ tải lại RSC của route, không load lại trang, giữ vị trí
// cuộn. Chống spam: tối đa 1 lần refresh / 10 giây.
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

const CHANNEL = "linkbio-blocks";
const MIN_INTERVAL_MS = 10_000;

export default function LiveBlocksRefresh({ username }: { username: string }) {
  const router = useRouter();
  const lastRefreshRef = useRef(0);
  const usernameRef = useRef(username);
  // Đồng bộ ref trong effect (không ghi ref lúc render — React 19 cấm).
  useEffect(() => { usernameRef.current = username; }, [username]);

  useEffect(() => {
    // Tin nhắn kênh = thay đổi thật do user vừa làm ở dashboard → refresh ngay.
    // visibility/focus chỉ là lưới an toàn → chống spam bằng khoảng 10 giây.
    const refreshNow = () => {
      lastRefreshRef.current = Date.now();
      router.refresh();
    };
    const maybeRefresh = () => {
      if (Date.now() - lastRefreshRef.current < MIN_INTERVAL_MS) return;
      refreshNow();
    };
    const bc = new BroadcastChannel(CHANNEL);
    const onMsg = (e: MessageEvent) => {
      const d = e.data as { type?: string; username?: string } | null;
      if (d?.type === "blocks-changed" && d.username === usernameRef.current) refreshNow();
    };
    bc.addEventListener("message", onMsg);
    const onVisible = () => { if (!document.hidden) maybeRefresh(); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      bc.removeEventListener("message", onMsg);
      bc.close();
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [router]);

  return null;
}
