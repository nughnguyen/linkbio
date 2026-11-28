"use client";
// Beacon ghi lượt xem 1 lần khi trang công khai mount (dedupe bằng cookie ở /api/views).
import { useEffect, useRef } from "react";

export default function ViewTracker({ profileId }: { profileId: string }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    fetch("/api/views", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profileId }) }).catch(() => {});
  }, [profileId]);
  return null;
}
