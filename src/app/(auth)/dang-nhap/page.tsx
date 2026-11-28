"use client";
// Đăng nhập / Đăng ký: email + mật khẩu (Credentials) + Google (khi đã cấu hình key).
import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function Form() {
  const sp = useSearchParams();
  const [mode, setMode] = useState(sp.get("mode") === "register" ? "register" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    if (mode === "register") {
      const r = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, username, displayName }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(d.error ?? "Đăng ký thất bại"); setBusy(false); return; }
    }
    const r = await signIn("credentials", { email, password, redirect: false });
    if (r?.error) setErr("Email hoặc mật khẩu chưa đúng");
    else window.location.href = "/dashboard/lien-ket";
    setBusy(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF9F5] px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg">
        <Link href="/" className="text-2xl font-extrabold">linkbio</Link>
        <h1 className="mt-4 text-2xl font-bold">{mode === "login" ? "Chào mừng trở lại" : "Tạo trang của bạn"}</h1>
        <p className="mt-1 text-sm text-neutral-500">{mode === "login" ? "Đăng nhập để quản lý trang link-in-bio." : "Miễn phí — chỉ mất 1 phút."}</p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          {mode === "register" && (<>
            <input required value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Tên hiển thị (vd: Minh Anh)" className="w-full rounded-xl border px-4 py-3" />
            <div className="flex items-center rounded-xl border px-4"><span className="text-neutral-400">linkbio.vn/</span><input required value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} placeholder="username" className="w-full py-3 outline-none" /></div>
          </>)}
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-xl border px-4 py-3" />
          <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mật khẩu (≥ 6 ký tự)" className="w-full rounded-xl border px-4 py-3" />
          {err && <p className="text-sm font-semibold text-red-600">{err}</p>}
          <button disabled={busy} className="w-full rounded-full bg-violet-600 py-3 font-bold text-white disabled:opacity-50">{busy ? "Đang xử lý..." : mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}</button>
        </form>
        <button onClick={() => signIn("google", { callbackUrl: "/dashboard/lien-ket" })} className="mt-3 w-full rounded-full border py-3 font-semibold">Tiếp tục với Google</button>
        <p className="mt-4 text-center text-sm text-neutral-500">
          {mode === "login" ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
          <button onClick={() => setMode(mode === "login" ? "register" : "login")} className="font-semibold text-violet-600 underline">{mode === "login" ? "Đăng ký" : "Đăng nhập"}</button>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><Form /></Suspense>;
}
