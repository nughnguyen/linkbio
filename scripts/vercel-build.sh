#!/usr/bin/env bash
# Build trên Vercel: generate Prisma client + push schema lên Postgres thật + build Next.
# - Khi có DATABASE_URL thật (Vercel đã set qua Storage/Postgres): `prisma db push` tạo bảng
#   trước khi build, nên đăng ký/tài khoản mới không còn lỗi "Đăng ký thất bại" do thiếu bảng.
#   Ưu tiên URL non-pooling (`*_NON_POOLING`) khi có, vì db push cần kết nối trực tiếp.
# - Khi không có DATABASE_URL (build local không có DB): chỉ generate bằng URL giả rồi build tiếp.
# Lưu ý: KHÔNG export DATABASE_URL giả lên đầu — URL giả localhost sẽ làm `db push` fail.
set -eu
if [ -n "${DATABASE_URL:-}" ]; then
  npx prisma generate
  DATABASE_URL="${DATABASE_URL_NON_POOLING:-$DATABASE_URL}" npx prisma db push
else
  DATABASE_URL="postgresql://linkbio:linkbio@localhost:5432/linkbio" npx prisma generate
fi
npx next build
