// Prisma 7: connection URL cho migrate nằm ở đây (không còn `url` trong schema).
// Dùng URL giả khi DATABASE_URL chưa được set (VD: lúc `prisma generate`
// trong build trên Vercel mà chưa cấu hình env) để build không chết ở bước
// load config — URL thật vẫn được dùng khi chạy vì env sẽ có giá trị thật.
import { defineConfig } from "prisma/config";
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    url:
      process.env.DATABASE_URL ??
      "postgresql://linkbio:linkbio@localhost:5432/linkbio",
  },
});
