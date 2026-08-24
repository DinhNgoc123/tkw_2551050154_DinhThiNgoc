// js/nav.js
// Tính năng 1: Menu mobile
// Tính năng 2: Navbar khi cuộn
// Bài khởi động: Nút lên đầu trang

/* ------------------------------------------------------------------ */
/* Tính năng 1 — Menu mobile                                          */
/* ------------------------------------------------------------------ */

export function initNav() {
  const toggle = document.querySelector('[aria-controls="nav-mobile"]');
  const menu = document.getElementById("nav-mobile");

  if (!toggle || !menu) return;

  // Một hàm duy nhất quản lý toàn bộ trạng thái menu
  function setOpen(open) {
    // 1. Hiện / ẩn menu
    menu.classList.toggle("hidden", !open);

    // 2. Cập nhật trạng thái cho trình đọc màn hình
    toggle.setAttribute("aria-expanded", String(open));

    // 3. Cập nhật nhãn của nút
    toggle.setAttribute(
      "aria-label",
      open ? "Đóng menu" : "Mở menu"
    );

    // 4. Chặn cuộn nền khi menu đang mở
    document.body.classList.toggle("overflow-hidden", open);
  }

  const isOpen = () =>
    toggle.getAttribute("aria-expanded") === "true";

  // Bấm nút để mở / đóng menu
  toggle.addEventListener("click", () => {
    setOpen(!isOpen());
  });

  // ESC để đóng menu
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!isOpen()) return;

    setOpen(false);
    toggle.focus();
  });

  // Bấm ra ngoài header để đóng menu
  document.addEventListener("click", (e) => {
    if (!isOpen()) return;

    const clickedInsideHeader = e.target.closest("header");

    if (!clickedInsideHeader) {
      setOpen(false);
    }
  });

  // Khi chuyển sang desktop thì tự đóng menu
  const desktopMedia = window.matchMedia("(min-width: 1024px)");

  const handleDesktopChange = (e) => {
    if (e.matches) {
      setOpen(false);
    }
  };

  desktopMedia.addEventListener("change", handleDesktopChange);

  // Click link trong menu mobile thì đóng menu
  menu.addEventListener("click", (e) => {
    const link = e.target.closest("a");

    if (!link) return;

    setOpen(false);
  });
}


/* ------------------------------------------------------------------ */
/* Tính năng 2 — Navbar đổi trạng thái khi cuộn                      */
/* ------------------------------------------------------------------ */

export function initHeaderOnScroll() {
  const header = document.querySelector("header");
  const sentinel = document.getElementById("nav-sentinel");

  if (!header || !sentinel) return;

  // Theo dõi sentinel thay vì nghe sự kiện scroll
  const observer = new IntersectionObserver(([entry]) => {
    const scrolled = !entry.isIntersecting;

    header.classList.toggle("shadow-sm", scrolled);
    header.classList.toggle("is-scrolled", scrolled);
  });

  observer.observe(sentinel);
}


/* ------------------------------------------------------------------ */
/* Bài khởi động — Nút "Lên đầu trang"                               */
/* ------------------------------------------------------------------ */

export function initToTop() {
  const btn = document.getElementById("nut-len-dau");
  const sentinel = document.getElementById("nav-sentinel");

  if (!btn || !sentinel) return;

  // Chỉ hiện nút sau khi cuộn khoảng 400px
  const observer = new IntersectionObserver(
    ([entry]) => {
      const shouldShow = !entry.isIntersecting;

      btn.classList.toggle("is-visible", shouldShow);
    },
    {
      rootMargin: "400px 0px 0px 0px",
    }
  );

  observer.observe(sentinel);

  // Bấm nút → quay về đầu trang
  btn.addEventListener("click", () => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "auto" : "smooth",
    });

    // Trả focus về đầu trang
    const main = document.getElementById("main");

    if (main) {
      main.setAttribute("tabindex", "-1");
      main.focus();
    }
  });
}