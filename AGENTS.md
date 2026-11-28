<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Dev DB local (ghi chú của Muse, giữ lại)
- PostgreSQL 16 cài bằng apt (Postgres của docker-compose đã mất theo lần restart VM 28/11) — DB `linkbio`, dữ liệu ở `/var/lib/postgresql/16/main`, khởi động bằng `pg_ctlcluster 16 main start` nếu VM restart; seed lại bằng script trong `~/workspace/linkbio/.mobile-check/seed-mobile.ts` (sau `prisma db push`).
- Playwright: `npx playwright install chromium` đã xóa cache browser và tải lại thất bại (sandbox proxy chặn cdn.playwright.dev) — browser đang dùng là `@sparticuz/chromium` ở `/tmp/chromium` (cài ở `/tmp/pw-browsers/`). Script Playwright phải dùng `executablePath: "/tmp/chromium"`. Lưu ý `/tmp` mất khi VM restart — nếu Playwright không chạy được thì cài lại @sparticuz/chromium hoặc thử `npx playwright install chromium` khi proxy cho phép.
