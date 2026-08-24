// js/slider.js — Tính năng 6: Slider cảm nhận
// Tự viết bằng JavaScript, không dùng thư viện.

const TU_CHAY = 6000;

export function initSlider() {
  // Khớp với id đang có trong index.html
  const root = document.getElementById("testimonial-slider");

  if (!root) return;

  const track = root.querySelector("[data-slider-track]");
  const slides = [...root.querySelectorAll("[data-slide]")];
  const dotsBox = root.querySelector("[data-slider-dots]");
  const prev = root.querySelector("[data-slider-prev]");
  const next = root.querySelector("[data-slider-next]");

  if (!track || slides.length === 0) return;

  let index = 0;
  let timer = null;

  /* =========================================================
     TẠO CÁC CHẤM BẰNG JAVASCRIPT
     ========================================================= */

  const dots = [];

  if (dotsBox) {
    slides.forEach((_, i) => {
      const dot = document.createElement("button");

      dot.type = "button";
      dot.className = "slider-dot";

      dot.setAttribute(
        "aria-label",
        `Xem cảm nhận ${i + 1} trên ${slides.length}`
      );

      dot.addEventListener("click", () => {
        go(i);
        restart();
      });

      dotsBox.appendChild(dot);
      dots.push(dot);
    });
  }

  /* =========================================================
     CHUYỂN SLIDE
     ========================================================= */

  function go(nextIndex) {
    index =
      (nextIndex + slides.length) %
      slides.length;

    // Dịch toàn bộ track
    track.style.transform =
      `translateX(-${index * 100}%)`;

    // Cập nhật trạng thái từng slide
    slides.forEach((slide, i) => {
      const isCurrent = i === index;

      slide.toggleAttribute("inert", !isCurrent);
      slide.setAttribute(
        "aria-hidden",
        String(!isCurrent)
      );
    });

    // Cập nhật aria-current cho dots
    dots.forEach((dot, i) => {
      if (i === index) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }

  /* =========================================================
     AUTO SLIDER
     ========================================================= */

  function start() {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) return;

    stop();

    timer = setInterval(() => {
      go(index + 1);
    }, TU_CHAY);
  }

  function stop() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  }

  function restart() {
    stop();
    start();
  }

  /* =========================================================
     NÚT PREV / NEXT
     ========================================================= */

  prev?.addEventListener("click", () => {
    go(index - 1);
    restart();
  });

  next?.addEventListener("click", () => {
    go(index + 1);
    restart();
  });

  /* =========================================================
     BÀN PHÍM
     ========================================================= */

  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(index - 1);
      restart();
    }

    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(index + 1);
      restart();
    }
  });

  /* =========================================================
     DỪNG KHI NGƯỜI DÙNG ĐANG XEM
     ========================================================= */

  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", start);

  root.addEventListener("focusin", stop);
  root.addEventListener("focusout", (e) => {
    // Chỉ chạy lại khi focus đã rời khỏi toàn bộ slider
    if (!root.contains(e.relatedTarget)) {
      start();
    }
  });

  /* =========================================================
     KHI CHUYỂN TAB
     ========================================================= */

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  });

  /* =========================================================
     TRẠNG THÁI BAN ĐẦU
     ========================================================= */

  go(0);
  start();
}