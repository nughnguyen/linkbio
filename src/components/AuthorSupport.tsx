// Tên admin ở footer ("Made with GumballZ Bio · by GumballZ"): bấm mở popup
// ủng hộ ADMIN với mã VietQR ĐỘNG (giống pattern gumballz-website: QR theo số
// tiền + mã LB mới, xác nhận qua webhook iPhone + Discord). Config ngân hàng
// lấy từ GET /api/author-support (env BANK_* của chủ site).
"use client";
import { useCallback, useEffect, useState } from "react";
import { SupportModal } from "./SupportButton";
import type { SupportConfig } from "@/lib/validation";

export default function AuthorSupport({ className = "", label = "GumballZ" }: { className?: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const [config, setConfig] = useState<SupportConfig>({ enabled: true });
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    fetch("/api/author-support")
      .then((r) => r.json())
      .then((d) => {
        if (d.enabled) {
          setConfig({ enabled: true, bank: d.bank, accountNumber: d.accountNumber, accountName: d.accountName });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {label}
      </button>
      {open && <SupportModal config={config} username="GumballZ" author onClose={close} />}
    </>
  );
}
