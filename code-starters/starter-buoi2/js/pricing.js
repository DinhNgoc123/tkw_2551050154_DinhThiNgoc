// js/pricing.js
// Tính năng 5 — Công tắc giá tháng / năm

const dong = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

export function initPricing() {
  const sw = document.getElementById("cong-tac-gia");
  if (!sw) return;

  const prices = [...document.querySelectorAll("[data-price]")];
  const units = [...document.querySelectorAll("[data-price-unit]")];

  if (prices.length === 0) return;

  // Vẽ giá lần đầu theo trạng thái có sẵn trong HTML
  render(sw.getAttribute("aria-checked") === "true");

  // Bấm công tắc
  sw.addEventListener("click", () => {
    const yearly =
      sw.getAttribute("aria-checked") !== "true";

    render(yearly);
  });

  // Hỗ trợ bàn phím
  sw.addEventListener("keydown", (e) => {
    // Space
    if (e.key === " ") {
      e.preventDefault();

      const yearly =
        sw.getAttribute("aria-checked") !== "true";

      render(yearly);
    }

    // Enter
    if (e.key === "Enter") {
      const yearly =
        sw.getAttribute("aria-checked") !== "true";

      render(yearly);
    }
  });

  function render(yearly) {
    // a. Cập nhật trạng thái ARIA
    sw.setAttribute("aria-checked", String(yearly));

    // Cập nhật label để người dùng biết trạng thái
    sw.setAttribute(
      "aria-label",
      yearly
        ? "Chuyển sang giá theo tháng"
        : "Chuyển sang giá theo năm"
    );

    // b. Cập nhật tất cả giá
    prices.forEach((el) => {
      const value = yearly
        ? el.dataset.yearly
        : el.dataset.monthly;

      el.textContent = dong.format(Number(value));
    });

    // c. Cập nhật đơn vị /tháng hoặc /năm
    units.forEach((el) => {
      el.textContent = yearly ? "/năm" : "/tháng";
    });
  }
}