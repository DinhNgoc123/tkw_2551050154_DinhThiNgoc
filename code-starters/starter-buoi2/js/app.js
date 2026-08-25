const DATA_URLS = [
  "./data/records.json",
  "./data/record.json",
];

const STORAGE_KEY = "coffee-manager-orders-v2";


// =====================================================
// STATE
// =====================================================

const state = {
  records: [],
  query: "",
  category: "all",
  status: "all",
  sort: "date-desc",
  loading: true,
  error: null,
};


// =====================================================
// DOM
// =====================================================

const loadingState = document.querySelector("#loading-state");
const errorState = document.querySelector("#error-state");
const errorMessage = document.querySelector("#error-message");
const retryButton = document.querySelector("#retry-button");

const emptyState = document.querySelector("#empty-state");
const dataState = document.querySelector("#data-state");
const ordersBody = document.querySelector("#orders-body");

const searchInput = document.querySelector("#search-input");
const categoryFilter = document.querySelector("#category-filter");
const statusFilter = document.querySelector("#status-filter");
const sortSelect = document.querySelector("#sort-select");

const totalOrders = document.querySelector("#total-orders");
const completedOrders = document.querySelector("#completed-orders");
const processingOrders = document.querySelector("#processing-orders");
const totalRevenue = document.querySelector("#total-revenue");

const orderFormWrapper = document.querySelector("#order-form-wrapper");
const orderForm = document.querySelector("#order-form");

const addOrderButton = document.querySelector("#add-order-button");
const emptyAddButton = document.querySelector("#empty-add-button");
const cancelOrderButton = document.querySelector("#cancel-order-button");

const resetDataButton = document.querySelector("#reset-data-button");

const mobileMenuButton = document.querySelector("#mobile-menu-button");
const mobileMenu = document.querySelector("#nav-mobile");


// =====================================================
// HELPERS
// =====================================================

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}


function normalize(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ")
    .trim();
}


function getToday() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}


function generateOrderId() {
  const maxNumber = state.records.reduce((max, record) => {
    const match = String(record.id || "").match(/(\d+)$/);

    if (!match) {
      return max;
    }

    return Math.max(max, Number(match[1]));
  }, 0);

  return `CF-${String(maxNumber + 1).padStart(3, "0")}`;
}


function formatDate(value) {
  if (!value) {
    return "-";
  }

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat("vi-VN").format(date);
}


// =====================================================
// NORMALIZE RECORD
// =====================================================

function normalizeRecord(record, index = 0) {
  return {
    id:
      record?.id ||
      `CF-${String(index + 1).padStart(3, "0")}`,

    name:
      record?.name ??
      record?.trader ??
      "",

    category:
      record?.category ??
      "",

    quantity:
      Number(
        record?.quantity ??
        record?.weight ??
        0
      ) || 0,

    amount:
      Number(record?.amount) || 0,

    status:
      record?.status ??
      "",

    date:
      record?.date ??
      "",
  };
}


// =====================================================
// SORT
// =====================================================

const sorters = {
  "date-desc": (a, b) =>
    String(b.date || "").localeCompare(
      String(a.date || "")
    ),

  "date-asc": (a, b) =>
    String(a.date || "").localeCompare(
      String(b.date || "")
    ),

  "amount-desc": (a, b) =>
    Number(b.amount || 0) -
    Number(a.amount || 0),

  "amount-asc": (a, b) =>
    Number(a.amount || 0) -
    Number(b.amount || 0),
};


// =====================================================
// LOCAL STORAGE
// =====================================================

function saveRecords() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(state.records)
    );

    console.log(
      "Đã lưu LocalStorage:",
      state.records.length
    );

    return true;
  } catch (error) {
    console.error(
      "Không thể lưu LocalStorage:",
      error
    );

    return false;
  }
}


function getSavedRecords() {
  try {
    const saved =
      localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return null;
    }

    const parsed =
      JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return null;
    }

    return parsed.map(normalizeRecord);

  } catch (error) {
    console.warn(
      "LocalStorage không hợp lệ:",
      error
    );

    return null;
  }
}


// =====================================================
// UI STATE
// =====================================================

function showLoading() {
  state.loading = true;
  state.error = null;

  loadingState?.classList.remove("hidden");
  errorState?.classList.add("hidden");
  emptyState?.classList.add("hidden");
  dataState?.classList.add("hidden");

  loadingState?.setAttribute(
    "aria-busy",
    "true"
  );
}


function showError(message) {
  state.loading = false;
  state.error = message;

  loadingState?.classList.add("hidden");
  errorState?.classList.remove("hidden");
  emptyState?.classList.add("hidden");
  dataState?.classList.add("hidden");

  if (errorMessage) {
    errorMessage.textContent = message;
  }

  loadingState?.setAttribute(
    "aria-busy",
    "false"
  );
}


function showContent() {
  state.loading = false;
  state.error = null;

  loadingState?.classList.add("hidden");
  errorState?.classList.add("hidden");

  loadingState?.setAttribute(
    "aria-busy",
    "false"
  );
}


// =====================================================
// LOAD JSON
// =====================================================

async function fetchSampleRecords() {
  let lastError = null;

  for (const url of DATA_URLS) {
    try {
      console.log("Đang tải:", url);

      const response = await fetch(
        `${url}?t=${Date.now()}`,
        {
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}`
        );
      }

      const data =
        await response.json();

      if (!Array.isArray(data)) {
        throw new Error(
          "JSON không phải là một mảng."
        );
      }

      console.log(
        `Đã tải ${data.length} bản ghi từ ${url}`
      );

      return data.map(normalizeRecord);

    } catch (error) {
      console.warn(
        `Không tải được ${url}:`,
        error
      );

      lastError = error;
    }
  }

  throw (
    lastError ||
    new Error(
      "Không tìm thấy file JSON."
    )
  );
}


// =====================================================
// LOAD RECORDS
// =====================================================

async function loadRecords() {
  showLoading();

  try {
    const savedRecords =
      getSavedRecords();

    /*
     * Nếu LocalStorage có dữ liệu,
     * dùng dữ liệu LocalStorage.
     *
     * Nếu LocalStorage chưa có dữ liệu,
     * đọc từ records.json.
     */

    if (
      Array.isArray(savedRecords) &&
      savedRecords.length > 0
    ) {
      console.log(
        "Đang dùng dữ liệu LocalStorage:",
        savedRecords.length
      );

      state.records =
        savedRecords.map(normalizeRecord);

    } else {
      console.log(
        "LocalStorage chưa có dữ liệu -> đọc JSON"
      );

      state.records =
        await fetchSampleRecords();

      saveRecords();
    }

    console.log(
      "TỔNG RECORDS:",
      state.records.length
    );

    populateFilters();

    render();

  } catch (error) {
    console.error(
      "LỖI LOAD DATA:",
      error
    );

    showError(
      "Không tải được dữ liệu. " +
      "Hãy kiểm tra thư mục data/records.json. " +
      "Nếu bạn mở app.html bằng file:// thì hãy chạy bằng Live Server."
    );
  }
}


// =====================================================
// RESTORE SAMPLE DATA
// =====================================================

async function restoreSampleData() {
  const confirmed =
    window.confirm(
      "Khôi phục dữ liệu mẫu?\n\n" +
      "Dữ liệu hiện tại sẽ bị thay thế."
    );

  if (!confirmed) {
    return;
  }

  try {
    showLoading();

    const sampleRecords =
      await fetchSampleRecords();

    state.records =
      sampleRecords.map(normalizeRecord);

    state.query = "";
    state.category = "all";
    state.status = "all";
    state.sort = "date-desc";

    if (searchInput) {
      searchInput.value = "";
    }

    if (categoryFilter) {
      categoryFilter.value = "all";
    }

    if (statusFilter) {
      statusFilter.value = "all";
    }

    if (sortSelect) {
      sortSelect.value = "date-desc";
    }

    saveRecords();

    populateFilters();

    render();

  } catch (error) {
    console.error(
      "Lỗi khôi phục dữ liệu:",
      error
    );

    showError(
      "Không thể khôi phục dữ liệu mẫu. " +
      "Kiểm tra data/records.json."
    );
  }
}


// =====================================================
// FILTER OPTIONS
// =====================================================

function populateFilters() {
  if (!categoryFilter || !statusFilter) {
    return;
  }

  const categories = [
    ...new Set(
      state.records
        .map(record => record.category)
        .filter(Boolean)
    ),
  ];

  const statuses = [
    ...new Set(
      state.records
        .map(record => record.status)
        .filter(Boolean)
    ),
  ];


  // ---------------------------------------------------
  // CATEGORY
  // ---------------------------------------------------

  categoryFilter.replaceChildren();

  const allCategory =
    document.createElement("option");

  allCategory.value = "all";
  allCategory.textContent =
    "Tất cả loại";

  categoryFilter.appendChild(
    allCategory
  );

  categories.forEach(category => {
    const option =
      document.createElement("option");

    option.value = category;
    option.textContent = category;

    categoryFilter.appendChild(option);
  });


  // ---------------------------------------------------
  // STATUS
  // ---------------------------------------------------

  statusFilter.replaceChildren();

  const allStatus =
    document.createElement("option");

  allStatus.value = "all";
  allStatus.textContent =
    "Tất cả trạng thái";

  statusFilter.appendChild(
    allStatus
  );

  statuses.forEach(status => {
    const option =
      document.createElement("option");

    option.value = status;
    option.textContent = status;

    statusFilter.appendChild(option);
  });


  // ---------------------------------------------------
  // VALIDATE CURRENT FILTER
  // ---------------------------------------------------

  if (
    !categories.includes(
      state.category
    )
  ) {
    state.category = "all";
  }

  if (
    !statuses.includes(
      state.status
    )
  ) {
    state.status = "all";
  }


  categoryFilter.value =
    state.category;

  statusFilter.value =
    state.status;

  if (sortSelect) {
    sortSelect.value =
      state.sort;
  }
}


// =====================================================
// FILTER RECORDS
// =====================================================

function visibleRecords() {
  const keyword =
    normalize(state.query);

  const result =
    state.records.filter(record => {

      const matchCategory =
        state.category === "all" ||
        record.category ===
          state.category;

      const matchStatus =
        state.status === "all" ||
        record.status ===
          state.status;

      const matchSearch =
        !keyword ||
        normalize(record.id)
          .includes(keyword) ||
        normalize(record.name)
          .includes(keyword) ||
        normalize(record.category)
          .includes(keyword) ||
        normalize(record.status)
          .includes(keyword);

      return (
        matchCategory &&
        matchStatus &&
        matchSearch
      );
    });

  const sorter =
    sorters[state.sort] ||
    sorters["date-desc"];

  result.sort(sorter);

  return result;
}


// =====================================================
// RENDER
// =====================================================

function render() {
  console.log("RENDER:", {
    loading: state.loading,
    error: state.error,
    records: state.records.length,
  });

  /*
   * Chỉ dừng khi có lỗi.
   *
   * Không kiểm tra state.loading ở đây nữa,
   * vì showContent() sẽ chuyển loading = false.
   */

  if (state.error) {
    return;
  }

  showContent();

  updateSummary();

  const records =
    visibleRecords();

  console.log(
    "VISIBLE RECORDS:",
    records.length
  );


  // ---------------------------------------------------
  // TABLE
  // ---------------------------------------------------

  if (ordersBody) {
    ordersBody.replaceChildren(
      ...records.map(createOrderRow)
    );
  }


  // ---------------------------------------------------
  // EMPTY
  // ---------------------------------------------------

  if (records.length === 0) {
    dataState?.classList.add(
      "hidden"
    );

    emptyState?.classList.remove(
      "hidden"
    );

    return;
  }


  // ---------------------------------------------------
  // DATA
  // ---------------------------------------------------

  emptyState?.classList.add(
    "hidden"
  );

  dataState?.classList.remove(
    "hidden"
  );
}


// =====================================================
// TABLE ROW
// =====================================================

function createOrderRow(record) {
  const row =
    document.createElement("tr");

  row.className =
    "border-b border-line last:border-b-0 hover:bg-surface-alt/50 transition";


  // ---------------------------------------------------
  // ID
  // ---------------------------------------------------

  const idCell =
    document.createElement("td");

  idCell.className =
    "px-5 py-4 text-sm font-semibold";

  idCell.textContent =
    record.id || "-";


  // ---------------------------------------------------
  // NAME
  // ---------------------------------------------------

  const nameCell =
    document.createElement("td");

  nameCell.className =
    "px-5 py-4 text-sm";

  nameCell.textContent =
    record.name || "-";


  // ---------------------------------------------------
  // CATEGORY
  // ---------------------------------------------------

  const categoryCell =
    document.createElement("td");

  categoryCell.className =
    "px-5 py-4 text-sm";

  categoryCell.textContent =
    record.category || "-";


  // ---------------------------------------------------
  // STATUS
  // ---------------------------------------------------

  const statusCell =
    document.createElement("td");

  statusCell.className =
    "px-5 py-4 text-sm";

  const statusBadge =
    document.createElement("span");

  statusBadge.className =
    getStatusBadgeClass(
      record.status
    );

  statusBadge.textContent =
    record.status || "-";

  statusCell.appendChild(
    statusBadge
  );


  // ---------------------------------------------------
  // QUANTITY
  // ---------------------------------------------------

  const quantityCell =
    document.createElement("td");

  quantityCell.className =
    "px-5 py-4 text-sm";

  quantityCell.textContent =
    Number(record.quantity) || 0;


  // ---------------------------------------------------
  // AMOUNT
  // ---------------------------------------------------

  const amountCell =
    document.createElement("td");

  amountCell.className =
    "px-5 py-4 text-sm font-semibold text-brand-600";

  amountCell.textContent =
    formatCurrency(record.amount);


  // ---------------------------------------------------
  // DATE
  // ---------------------------------------------------

  const dateCell =
    document.createElement("td");

  dateCell.className =
    "px-5 py-4 text-sm whitespace-nowrap";

  dateCell.textContent =
    formatDate(record.date);


  // ---------------------------------------------------
  // ACTION
  // ---------------------------------------------------

  const actionCell =
    document.createElement("td");

  actionCell.className =
    "px-5 py-4";

  const deleteButton =
    document.createElement("button");

  deleteButton.type = "button";

  deleteButton.className =
    "text-sm font-semibold text-red-600 hover:underline";

  deleteButton.textContent =
    "Xóa";

  deleteButton.addEventListener(
    "click",
    () => deleteRecord(record.id)
  );

  actionCell.appendChild(
    deleteButton
  );


  // ---------------------------------------------------
  // APPEND
  // ---------------------------------------------------

  row.append(
    idCell,
    nameCell,
    categoryCell,
    statusCell,
    quantityCell,
    amountCell,
    dateCell,
    actionCell
  );

  return row;
}


// =====================================================
// STATUS BADGE
// =====================================================

function getStatusBadgeClass(status) {
  const value =
    normalize(status);

  if (
    value === "hoan thanh" ||
    value === "completed" ||
    value === "da chot"
  ) {
    return (
      "inline-flex rounded-pill " +
      "bg-accent-500/10 px-3 py-1 " +
      "text-xs font-semibold text-accent-500"
    );
  }

  if (
    value === "dang xu ly" ||
    value === "processing"
  ) {
    return (
      "inline-flex rounded-pill " +
      "bg-brand-600/10 px-3 py-1 " +
      "text-xs font-semibold text-brand-600"
    );
  }

  if (
    value === "da huy" ||
    value === "cancelled"
  ) {
    return (
      "inline-flex rounded-pill " +
      "bg-red-500/10 px-3 py-1 " +
      "text-xs font-semibold text-red-600"
    );
  }

  return (
    "inline-flex rounded-pill " +
    "bg-surface-alt px-3 py-1 " +
    "text-xs font-semibold"
  );
}


// =====================================================
// SUMMARY
// =====================================================

function updateSummary() {
  console.log(
    "UPDATE SUMMARY:",
    state.records
  );

  const records =
    Array.isArray(state.records)
      ? state.records
      : [];


  // ---------------------------------------------------
  // TOTAL
  // ---------------------------------------------------

  if (totalOrders) {
    totalOrders.textContent =
      String(records.length);
  } else {
    console.error(
      "KHÔNG TÌM THẤY #total-orders"
    );
  }


  // ---------------------------------------------------
  // COMPLETED
  // ---------------------------------------------------

  const completed =
    records.filter(record => {

      const status =
        normalize(record.status);

      return (
        status === "hoan thanh" ||
        status === "completed" ||
        status === "da chot"
      );
    }).length;


  if (completedOrders) {
    completedOrders.textContent =
      String(completed);
  } else {
    console.error(
      "KHÔNG TÌM THẤY #completed-orders"
    );
  }


  // ---------------------------------------------------
  // PROCESSING
  // ---------------------------------------------------

  const processing =
    records.filter(record => {

      const status =
        normalize(record.status);

      return (
        status === "dang xu ly" ||
        status === "processing"
      );
    }).length;


  if (processingOrders) {
    processingOrders.textContent =
      String(processing);
  } else {
    console.error(
      "KHÔNG TÌM THẤY #processing-orders"
    );
  }


  // ---------------------------------------------------
  // REVENUE
  // ---------------------------------------------------

  const revenue =
    records.reduce(
      (total, record) =>
        total +
        (Number(record.amount) || 0),
      0
    );


  if (totalRevenue) {
    totalRevenue.textContent =
      formatCurrency(revenue);
  } else {
    console.error(
      "KHÔNG TÌM THẤY #total-revenue"
    );
  }


  console.log(
    "SUMMARY:",
    {
      total: records.length,
      completed,
      processing,
      revenue,
    }
  );
}


// =====================================================
// DELETE
// =====================================================

function deleteRecord(id) {
  const record =
    state.records.find(
      item => item.id === id
    );

  if (!record) {
    return;
  }

  const confirmed =
    window.confirm(
      `Bạn có chắc muốn xóa ${record.id} - ${record.name}?`
    );

  if (!confirmed) {
    return;
  }


  const oldRecords =
    [...state.records];


  state.records =
    state.records.filter(
      item => item.id !== id
    );


  if (!saveRecords()) {
    state.records =
      oldRecords;

    window.alert(
      "Không thể lưu thay đổi."
    );

    return;
  }


  populateFilters();

  render();
}


// =====================================================
// FORM
// =====================================================

function openOrderForm() {
  if (!orderFormWrapper) {
    return;
  }

  orderFormWrapper.classList.remove(
    "hidden"
  );

  clearFormErrors();


  const dateInput =
    document.querySelector(
      "#order-date"
    );


  if (
    dateInput &&
    !dateInput.value
  ) {
    dateInput.value =
      getToday();
  }


  const firstInput =
    orderForm?.querySelector(
      "input:not([type='hidden']), select"
    );


  firstInput?.focus();


  orderFormWrapper.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}


function closeOrderForm() {
  if (!orderFormWrapper) {
    return;
  }

  orderFormWrapper.classList.add(
    "hidden"
  );

  orderForm?.reset();

  clearFormErrors();
}


// =====================================================
// FORM ERRORS
// =====================================================

function getErrorElement(field) {
  if (!field?.id) {
    return null;
  }

  return document.querySelector(
    `#${field.id}-error`
  );
}


function clearFormErrors() {
  if (!orderForm) {
    return;
  }


  orderForm
    .querySelectorAll(
      "input, select, textarea"
    )
    .forEach(field => {

      field.removeAttribute(
        "aria-invalid"
      );


      const error =
        getErrorElement(field);


      if (error) {
        error.textContent = "";
      }
    });


  const summary =
    document.querySelector(
      "#form-summary"
    );


  if (summary) {
    summary.classList.add(
      "hidden"
    );
  }
}


function showFieldError(
  field,
  message
) {
  field.setAttribute(
    "aria-invalid",
    "true"
  );


  const error =
    getErrorElement(field);


  if (error) {
    error.textContent =
      message;
  }
}


function messageFor(field) {
  const validity =
    field.validity;


  if (validity.valueMissing) {
    return "Vui lòng điền mục này.";
  }


  if (validity.typeMismatch) {
    return "Vui lòng nhập đúng định dạng.";
  }


  if (validity.patternMismatch) {
    return "Dữ liệu chưa đúng định dạng.";
  }


  if (validity.tooShort) {
    return `Vui lòng nhập ít nhất ${field.minLength} ký tự.`;
  }


  if (validity.rangeUnderflow) {
    return `Giá trị phải lớn hơn hoặc bằng ${field.min}.`;
  }


  if (validity.badInput) {
    return "Vui lòng nhập giá trị hợp lệ.";
  }


  return "Vui lòng kiểm tra lại.";
}


function validateForm() {
  clearFormErrors();


  if (!orderForm) {
    return false;
  }


  const fields =
    [
      ...orderForm.querySelectorAll(
        "input, select, textarea"
      ),
    ].filter(
      field =>
        !field.disabled &&
        field.type !== "hidden"
    );


  const invalidFields =
    fields.filter(
      field =>
        !field.checkValidity()
    );


  if (
    invalidFields.length === 0
  ) {
    return true;
  }


  invalidFields.forEach(field => {
    showFieldError(
      field,
      messageFor(field)
    );
  });


  const summary =
    document.querySelector(
      "#form-summary"
    );


  if (summary) {
    summary.textContent =
      `Có ${invalidFields.length} mục chưa hợp lệ. Vui lòng kiểm tra các trường được đánh dấu.`;

    summary.classList.remove(
      "hidden"
    );
  }


  invalidFields[0].focus();

  return false;
}


// =====================================================
// CREATE RECORD FROM FORM
// =====================================================

function createRecordFromForm() {
  const idInput =
    document.querySelector(
      "#order-id"
    );

  const traderInput =
    document.querySelector(
      "#order-trader"
    );

  const categoryInput =
    document.querySelector(
      "#order-category"
    );

  const statusInput =
    document.querySelector(
      "#order-status"
    );

  const weightInput =
    document.querySelector(
      "#order-weight"
    );

  const amountInput =
    document.querySelector(
      "#order-amount"
    );

  const dateInput =
    document.querySelector(
      "#order-date"
    );


  const id =
    idInput?.value.trim() ||
    generateOrderId();


  const name =
    traderInput?.value.trim() ||
    "";


  const category =
    categoryInput?.value.trim() ||
    "";


  const status =
    statusInput?.value ||
    "";


  const quantity =
    Number(
      weightInput?.value
    ) || 0;


  const amount =
    Number(
      amountInput?.value
    ) || 0;


  const date =
    dateInput?.value ||
    getToday();


  return {
    id,
    name,
    category,
    quantity,
    amount,
    status,
    date,
  };
}


// =====================================================
// FORM EVENTS
// =====================================================

if (orderForm) {

  const fields =
    orderForm.querySelectorAll(
      "input, select, textarea"
    );


  fields.forEach(field => {

    const clearError =
      () => {

        field.removeAttribute(
          "aria-invalid"
        );


        const error =
          getErrorElement(field);


        if (error) {
          error.textContent = "";
        }
      };


    field.addEventListener(
      "input",
      clearError
    );


    field.addEventListener(
      "change",
      clearError
    );
  });


  orderForm.addEventListener(
    "submit",
    event => {

      event.preventDefault();


      if (!validateForm()) {
        return;
      }


      const newRecord =
        createRecordFromForm();


      /*
       * Kiểm tra ID trùng.
       */

      const duplicate =
        state.records.some(
          record =>
            normalize(record.id) ===
            normalize(newRecord.id)
        );


      if (duplicate) {
        const idField =
          document.querySelector(
            "#order-id"
          );


        if (idField) {
          showFieldError(
            idField,
            "Mã bản ghi này đã tồn tại."
          );

          idField.focus();
        }


        const summary =
          document.querySelector(
            "#form-summary"
          );


        if (summary) {
          summary.textContent =
            "Mã bản ghi đã tồn tại. Vui lòng nhập mã khác.";

          summary.classList.remove(
            "hidden"
          );
        }


        return;
      }


      state.records.unshift(
        newRecord
      );


      if (!saveRecords()) {

        state.records.shift();


        window.alert(
          "Không thể lưu dữ liệu."
        );


        return;
      }


      populateFilters();

      render();

      closeOrderForm();


      dataState?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  );
}


// =====================================================
// SEARCH
// =====================================================

let searchTimer = null;


if (searchInput) {

  searchInput.addEventListener(
    "input",
    event => {

      clearTimeout(
        searchTimer
      );


      searchTimer =
        setTimeout(() => {

          state.query =
            event.target.value.trim();

          render();

        }, 200);
    }
  );
}


// =====================================================
// FILTER - CATEGORY
// =====================================================

if (categoryFilter) {

  categoryFilter.addEventListener(
    "change",
    event => {

      state.category =
        event.target.value;

      render();
    }
  );
}


// =====================================================
// FILTER - STATUS
// =====================================================

if (statusFilter) {

  statusFilter.addEventListener(
    "change",
    event => {

      state.status =
        event.target.value;

      render();
    }
  );
}


// =====================================================
// SORT
// =====================================================

if (sortSelect) {

  sortSelect.addEventListener(
    "change",
    event => {

      state.sort =
        event.target.value;

      render();
    }
  );
}


// =====================================================
// BUTTONS
// =====================================================

addOrderButton?.addEventListener(
  "click",
  openOrderForm
);


emptyAddButton?.addEventListener(
  "click",
  openOrderForm
);


cancelOrderButton?.addEventListener(
  "click",
  closeOrderForm
);


retryButton?.addEventListener(
  "click",
  loadRecords
);


resetDataButton?.addEventListener(
  "click",
  restoreSampleData
);


// =====================================================
// MOBILE MENU
// =====================================================

function toggleMobileMenu() {
  if (
    !mobileMenuButton ||
    !mobileMenu
  ) {
    return;
  }


  const isOpen =
    mobileMenuButton.getAttribute(
      "aria-expanded"
    ) === "true";


  mobileMenuButton.setAttribute(
    "aria-expanded",
    String(!isOpen)
  );


  mobileMenuButton.setAttribute(
    "aria-label",
    isOpen
      ? "Mở menu"
      : "Đóng menu"
  );


  mobileMenu.classList.toggle(
    "hidden"
  );
}


function closeMobileMenu() {
  if (
    !mobileMenuButton ||
    !mobileMenu
  ) {
    return;
  }


  mobileMenuButton.setAttribute(
    "aria-expanded",
    "false"
  );


  mobileMenuButton.setAttribute(
    "aria-label",
    "Mở menu"
  );


  mobileMenu.classList.add(
    "hidden"
  );
}


mobileMenuButton?.addEventListener(
  "click",
  toggleMobileMenu
);


mobileMenu
  ?.querySelectorAll("a")
  .forEach(link => {

    link.addEventListener(
      "click",
      closeMobileMenu
    );
  });


// =====================================================
// ESC KEY
// =====================================================

document.addEventListener(
  "keydown",
  event => {

    if (event.key !== "Escape") {
      return;
    }


    if (
      orderFormWrapper &&
      !orderFormWrapper.classList.contains(
        "hidden"
      )
    ) {
      closeOrderForm();
    }


    closeMobileMenu();
  }
);


// =====================================================
// INITIALIZE
// =====================================================

function initialize() {

  console.log(
    "======================================"
  );

  console.log(
    "Coffee Manager đang khởi động..."
  );

  console.log(
    "DATA URL:",
    DATA_URLS
  );

  console.log(
    "STORAGE KEY:",
    STORAGE_KEY
  );

  console.log(
    "DOM CHECK:",
    {
      totalOrders: !!totalOrders,
      completedOrders: !!completedOrders,
      processingOrders: !!processingOrders,
      totalRevenue: !!totalRevenue,
      ordersBody: !!ordersBody,
      orderForm: !!orderForm,
    }
  );

  console.log(
    "======================================"
  );


  loadRecords();
}


initialize();