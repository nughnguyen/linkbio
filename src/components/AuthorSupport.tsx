// Tên admin ở footer ("Made with GumballZ Bio · by GumballZ"): bấm mở popup
// ủng hộ ADMIN với mã VietQR ĐỘNG (giống pattern gumballz-website: QR theo số
// tiền + mã LB mới, xác nhận qua webhook iPhone + Discord). Config ngân hàng
// lấy từ GET /api/author-support (env BANK_* của chủ site).
"use client";
import { useCallback, useEffect, useState } from "react";
import { SupportModal } from "./SupportButton";
import type { BankConfig } from "@/lib/donation";

export default function AuthorSupport({ className = "", label = "GumballZ" }: { className?: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const [bank, setBank] = useState<BankConfig | null>(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    fetch("/api/author-support")
      .then((r) => r.json())
      .then((d) => {
        if (d.enabled) {
          setBank({ bankId: d.bank, accountNo: d.accountNumber, accountName: d.accountName });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {label}
      </button>
      {open && <SupportModal bank={bank} author onClose={close} />}
    </>
  );
}
