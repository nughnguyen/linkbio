// E2E: đăng ký → tạo link → xem trang công khai. Chạy: npx playwright test (cần DB + `npm run dev`).
import { test, expect } from "@playwright/test";

const unique = `e2e${Date.now().toString().slice(-6)}`;

test("đăng ký → tạo link → xem trang công khai", async ({ page }) => {
  await page.goto("/dang-nhap?mode=register");
  await page.getByPlaceholder("Tên hiển thị (vd: Minh Anh)").fill("E2E User");
  await page.getByPlaceholder("username").fill(unique);
  await page.getByPlaceholder("Email").fill(`${unique}@test.linkbio.vn`);
  await page.getByPlaceholder("Mật khẩu (≥ 6 ký tự)").fill("e2e123456");
  await page.getByRole("button", { name: "Tạo tài khoản" }).click();
  await expect(page).toHaveURL(/\/dashboard\/lien-ket/, { timeout: 15000 });

  await page.getByRole("button", { name: "+ Thêm liên kết" }).click();
  await page.getByPlaceholder("vd: Kênh YouTube").fill("Kênh YouTube E2E");
  await page.getByPlaceholder("https://...").first().fill("https://youtube.com/@e2e");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByText("Kênh YouTube E2E")).toBeVisible({ timeout: 10000 });

  await page.goto(`/${unique}`);
  await expect(page.getByText("E2E User")).toBeVisible();
  await expect(page.getByText("Kênh YouTube E2E")).toBeVisible();
});
