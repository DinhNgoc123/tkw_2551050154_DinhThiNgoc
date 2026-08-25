const KEY = "theme";

export function initTheme() {
  const btn = document.getElementById("nut-nen-toi");
  if (!btn) return;

  const root = document.documentElement;

  function isDark() {
    return root.classList.contains("dark");
  }

  function sync() {
    const dark = isDark();

    btn.setAttribute("aria-checked", String(dark));
    btn.setAttribute("aria-pressed", String(dark));

    btn.setAttribute(
      "aria-label",
      dark
        ? "Chuyển sang nền sáng"
        : "Chuyển sang nền tối"
    );
  }

  // Theme ban đầu
  const savedTheme = localStorage.getItem(KEY);

  if (savedTheme === "dark") {
    root.classList.add("dark");
  } else if (savedTheme === "light") {
    root.classList.remove("dark");
  } else {
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

    root.classList.toggle("dark", prefersDark);
  }

  sync();

  // Bấm nút đổi theme
  btn.addEventListener("click", () => {
    const dark = !isDark();

    root.classList.toggle("dark", dark);

    localStorage.setItem(
      KEY,
      dark ? "dark" : "light"
    );

    sync();
  });

  // Theo dõi theme hệ điều hành
  const media = window.matchMedia(
    "(prefers-color-scheme: dark)"
  );

  media.addEventListener("change", (event) => {
    const saved = localStorage.getItem(KEY);

    if (saved === "dark" || saved === "light") {
      return;
    }

    root.classList.toggle("dark", event.matches);

    sync();
  });
}