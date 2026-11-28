// Gửi Discord sau khi webhook flip donation thành công — best-effort, timeout 5s,
// lỗi Discord KHÔNG được fail webhook. Payload embed Components V2 (adapt từ gumballz-website).
export type DonationNotice = {
  userId: string | null; // id của chủ profile được ủng hộ (hoặc username)
  amount: number; orderCode: string; transactionId: string;
  status: "approved";
  autoCompletedVia: "iphone" | "sepay";
  timestamp: string;
};

const CONTAINER_ACCENT = 0x35c9a5;

function displayTime(ts: string): string {
  return new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(ts));
}

export function buildDiscordDonationPayload(n: DonationNotice) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  const time = displayTime(n.timestamp);
  const via = n.autoCompletedVia === "sepay" ? "SePay" : "webhook iPhone";
  return {
    flags: 32768,
    components: [{
      type: 17, accent_color: CONTAINER_ACCENT,
      components: [
        { type: 10, content: "**GumballZ Bio — Ủng hộ**" },
        { type: 10, content: "```\nĐơn ủng hộ đã tự động hoàn tất\n```" },
        { type: 10, content: `Thanh toán đã tự động hoàn tất qua ${via}. Không cần duyệt.${appUrl ? `\n[Mở GumballZ Bio](${appUrl})` : ""}` },
        { type: 14, divider: true, spacing: 1 },
        { type: 10, content: "```\n" + [
          ["Người nhận", n.userId ? `Tài khoản ${n.userId}` : "Khách"],
          ["Số tiền", `${Number(n.amount).toLocaleString("vi-VN")}đ`],
          ["Thời gian", time],
          ["Trạng thái", "Đã hoàn tất"],
        ].map(([k, v]) => `${k.padEnd(10, " ")} : ${v}`).join("\n") + "\n```" },
        { type: 10, content: `**Nội dung chuyển khoản / mã đơn**\n\`\`\`\n${n.orderCode}\n\`\`\`` },
        { type: 10, content: `**Mã giao dịch**\n\`\`\`\n${n.transactionId}\n\`\`\`` },
        { type: 10, content: `-# GumballZ Bio · Tự động hoàn tất · ${time}` },
      ],
    }],
    allowed_mentions: { parse: [] },
  };
}

export function discordWebhookUrl(rawUrl: string): URL {
  const url = new URL(rawUrl);
  url.searchParams.set("with_components", "true");
  url.searchParams.set("wait", "true");
  return url;
}

export async function notifyDonationCompleted(notice: DonationNotice): Promise<void> {
  const url = process.env.DISCORD_PAYMENT_REVIEW_WEBHOOK_URL;
  if (!url) return;
  try {
    const res = await fetch(discordWebhookUrl(url), {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildDiscordDonationPayload(notice)),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("Discord notification failed:", res.status);
  } catch (e) { console.error("Discord notification failed:", e); }
}
