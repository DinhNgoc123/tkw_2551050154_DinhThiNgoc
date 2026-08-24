// js/reveal.js — Tính năng 7: hiệu ứng lộ dần khi cuộn tới.

export function initReveal() {
  const items = [
    ...document.querySelectorAll("[data-reveal]")
  ];

  if (items.length === 0) return;

  // Người dùng yêu cầu giảm chuyển động:
  // hiện tất cả ngay, không tạo animation.
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reduceMotion) {
    items.forEach((item) => {
      item.classList.add("is-visible");
    });

    return;
  }

  // Theo dõi các phần tử khi chúng đi vào màn hình.
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");

        // Đã hiện rồi thì không cần theo dõi nữa.
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.15,
    }
  );

  // Bắt đầu theo dõi từng phần tử.
  items.forEach((item) => {
    observer.observe(item);
  });
}