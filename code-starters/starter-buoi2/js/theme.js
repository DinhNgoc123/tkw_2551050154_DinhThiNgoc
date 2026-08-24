// js/theme.js — Tính năng 4: công tắc nền sáng / nền tối

const KEY = "theme";

export function initTheme() {
  const btn = document.getElementById("nut-nen-toi");
  if (!btn) return;

  const root = document.documentElement;

  const isDark = () => root.classList.contains("dark");

  // Đồng bộ trạng thái nút với giao diện hiện tại
  function sync() {
    const dark = isDark();

    // Trạng thái ARIA của công tắc
    btn.setAttribute("aria-pressed", String(dark));

    // Nhãn phải mô tả hành động tiếp theo
    btn.setAttribute(
      "aria-label",
      dark ? "Chuyển sang nền sáng" : "Chuyển sang nền tối"
    );

    // Đồng bộ luôn aria-checked vì HTML hiện tại của bạn dùng role="switch"
    btn.setAttribute("aria-checked", String(dark));
  }

  // Đồng bộ ngay khi module chạy
  sync();

  // Bấm nút để đổi theme
  btn.addEventListener("click", () => {
    // a. Đổi giao diện
    root.classList.toggle("dark");

    // b. Lưu lựa chọn của người dùng
    localStorage.setItem(
      KEY,
      isDark() ? "dark" : "light"
    );

    // c. Cập nhật ARIA
    sync();
  });

  // Mở rộng: theo dõi thay đổi theme của hệ điều hành
  // Chỉ áp dụng nếu người dùng CHƯA tự chọn theme.
  const media = window.matchMedia(
    "(prefers-color-scheme: dark)"
  );

  media.addEventListener("change", (event) => {
    const savedTheme = localStorage.getItem(KEY);

    // Nếu người dùng đã chọn trước đó thì không ghi đè
    if (savedTheme) return;

    root.classList.toggle("dark", event.matches);

    sync();
  });
}