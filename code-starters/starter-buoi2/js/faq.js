// js/faq.js — Tính năng 3: accordion câu hỏi thường gặp.

export function initFaq() {
  const root = document.getElementById("cau-hoi");
  if (!root) return;

  const triggers = [
    ...root.querySelectorAll("[data-faq-trigger]")
  ];

  if (triggers.length === 0) return;

  // Đổi trạng thái một mục FAQ
  function setOpen(trigger, open) {
    const panelId = trigger.getAttribute("aria-controls");
    const panel = document.getElementById(panelId);

    if (!panel) return;

    trigger.setAttribute(
      "aria-expanded",
      String(open)
    );

    panel.hidden = !open;
  }

  // Một listener cho toàn bộ nhóm FAQ
  root.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-faq-trigger]");

    if (!trigger) return;

    // Mục vừa bấm sẽ mở hay đóng?
    const willOpen =
      trigger.getAttribute("aria-expanded") !== "true";

    // Đóng tất cả
    triggers.forEach((t) => {
      setOpen(t, false);
    });

    // Nếu trước đó đang đóng thì mở lại
    if (willOpen) {
      setOpen(trigger, true);
    }
  });

  // Điều khiển bằng bàn phím
  root.addEventListener("keydown", (e) => {
    const trigger = e.target.closest("[data-faq-trigger]");

    if (!trigger) return;

    const currentIndex = triggers.indexOf(trigger);

    if (currentIndex === -1) return;

    let nextIndex = currentIndex;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      nextIndex = (currentIndex + 1) % triggers.length;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      nextIndex =
        (currentIndex - 1 + triggers.length) %
        triggers.length;
    }

    if (e.key === "Home") {
      e.preventDefault();
      nextIndex = 0;
    }

    if (e.key === "End") {
      e.preventDefault();
      nextIndex = triggers.length - 1;
    }

    if (nextIndex !== currentIndex) {
      triggers[nextIndex].focus();
    }
  });

  // Trạng thái ban đầu: đóng hết
  triggers.forEach((trigger) => {
    setOpen(trigger, false);
  });
}