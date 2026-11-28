// Trang đăng nhập (server component): chỉ truyền cờ googleEnabled xuống Form.
// Nút "Tiếp tục với Google" chỉ hiện khi đã cấu hình AUTH_GOOGLE_ID + AUTH_GOOGLE_SECRET
// (provider Google chỉ đăng ký khi có key — bấm nút khi chưa có key sẽ lỗi).
import LoginForm from "./LoginForm";

export default function LoginPage() {
  const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  return <LoginForm googleEnabled={googleEnabled} />;
}
