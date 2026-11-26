const loginScreen = document.querySelector("#login-screen");
const adminShell = document.querySelector("#admin-shell");
const loginForm = document.querySelector("#login-form");
const loginPassword = document.querySelector("#login-password");
const loginError = document.querySelector("#login-error");

let orders = [];
let products = [];
let editingProductId = null;

try {
  orders = JSON.parse(localStorage.getItem("evos-orders")) || [];
} catch {
  orders = [];
}

try {
  products = JSON.parse(localStorage.getItem("evos-products")) || [];
} catch {
  products = [];
}

function formatPrice(price) {
  return new Intl.NumberFormat("uz-UZ").format(price) + " so‘m";
}

function showShell() {
  loginScreen.hidden = true;
  adminShell.hidden = false;
  renderDashboard();
  renderOrders();
  renderProducts();
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (loginPassword.value !== "12345") {
    loginError.textContent = "Parol noto‘g‘ri!";
    return;
  }
  sessionStorage.setItem("evos-admin", "open");
  showShell();
});

document.querySelector("#logout-button").addEventListener("click", () => {
  sessionStorage.removeItem("evos-admin");
  adminShell.hidden = true;
  loginScreen.hidden = false;
  loginPassword.value = "";
  loginPassword.focus();
});

if (sessionStorage.getItem("evos-admin") === "open") {
  showShell();
}

document.querySelectorAll(".nav-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    document.querySelectorAll(".view").forEach((view) => {
      view.hidden = true;
      view.classList.remove("active");
    });

    const view = document.querySelector(`#${button.dataset.view}-view`);
    view.hidden = false;
    view.classList.add("active");
    document.querySelector("#page-title").textContent =
      button.dataset.view === "dashboard"
        ? "Umumiy ko‘rinish"
        : button.dataset.view === "orders"
          ? "Buyurtmalar"
          : "Mahsulotlar";
  });
});

function renderDashboard() {
  const customers = new Set();
  const productTotals = {};
  let revenue = 0;
  let itemCount = 0;

  orders.forEach((order) => {
    revenue += Number(order.total) || 0;
    if (order.phone) customers.add(order.phone);
    (order.items || []).forEach((item) => {
      itemCount += Number(item.quantity) || 0;
      productTotals[item.name] =
        (productTotals[item.name] || 0) + (Number(item.quantity) || 0);
    });
  });

  document.querySelector("#order-count").textContent = `${orders.length} ta`;
  document.querySelector("#revenue-count").textContent = formatPrice(revenue);
  document.querySelector("#customer-count").textContent = `${customers.size} ta`;
  document.querySelector("#item-count").textContent = `${itemCount} ta`;

  const summary = document.querySelector("#product-summary");
  summary.textContent = "";
  Object.entries(productTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .forEach(([name, quantity]) => {
      const badge = document.createElement("span");
      badge.textContent = `${name}: ${quantity} ta`;
      summary.append(badge);
    });

  document.querySelector("#recent-orders").textContent = "";
  orders.slice(0, 5).forEach((order) => {
    document.querySelector("#recent-orders").append(createOrderCard(order));
  });
}

function createOrderCard(order) {
  const card = document.createElement("article");
  card.className = "order-card";

  const number = document.createElement("strong");
  number.textContent = order.number;

  const customer = document.createElement("div");
  customer.textContent = `Mijoz: ${order.customerName}`;

  const items = document.createElement("div");
  items.className = "order-items";
  (order.items || []).forEach((item) => {
    const row = document.createElement("div");
    row.className = "order-item";
    const name = document.createElement("span");
    name.textContent = `${item.name} × ${item.quantity}`;
    const price = document.createElement("strong");
    price.textContent = formatPrice((Number(item.price) || 0) * (Number(item.quantity) || 0));
    row.append(name, price);
    items.append(row);
  });

  const address = document.createElement("div");
  address.textContent = `Manzil: ${order.address}`;
  const phone = document.createElement("div");
  phone.textContent = `Telefon: ${order.phone}`;
  const date = document.createElement("div");
  date.textContent = `Sana: ${order.createdAt}`;
  const total = document.createElement("div");
  total.textContent = `Jami: ${formatPrice(order.total)}`;

  const status = document.createElement("label");
  status.className = "order-status";
  status.textContent = "Holati:";
  const select = document.createElement("select");
  ["Yangi", "Tayyorlanmoqda", "Yo‘lda", "Topshirildi"].forEach((statusName) => {
    const option = document.createElement("option");
    option.value = statusName;
    option.textContent = statusName;
    option.selected = (order.status || "Yangi") === statusName;
    select.append(option);
  });
  select.addEventListener("change", () => {
    order.status = select.value;
    localStorage.setItem("evos-orders", JSON.stringify(orders));
    renderDashboard();
  });
  status.append(select);

  card.append(number, customer, items, address, phone, date, status, total);
  return card;
}

function renderOrders(search = "") {
  const container = document.querySelector("#all-orders");
  container.textContent = "";
  const query = search.trim().toLowerCase();
  const filtered = orders.filter((order) => {
    if (!query) return true;
    return [order.customerName, order.phone, order.address, order.number]
      .some((value) => String(value || "").toLowerCase().includes(query));
  });

  if (filtered.length === 0) {
    container.textContent = "Buyurtmalar topilmadi";
    return;
  }
  filtered.forEach((order) => container.append(createOrderCard(order)));
}

document.querySelector("#order-search").addEventListener("input", (event) => {
  renderOrders(event.target.value);
});

const productForm = document.querySelector("#product-form");
const productName = document.querySelector("#product-name");
const productDescription = document.querySelector("#product-description");
const productPrice = document.querySelector("#product-price");
const productCategory = document.querySelector("#product-category");

function renderProducts() {
  const list = document.querySelector("#product-list");
  list.textContent = "";
  products.forEach((product) => {
    const row = document.createElement("article");
    row.className = "product-row";

    const info = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = product.name;
    const description = document.createElement("p");
    description.textContent = `${product.category} — ${product.description}`;
    info.append(name, description);

    const price = document.createElement("div");
    price.className = "price";
    price.textContent = formatPrice(product.price);

    const actions = document.createElement("div");
    actions.className = "product-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "edit-button";
    edit.dataset.id = product.id;
    edit.textContent = "Tahrirlash";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "delete-button";
    remove.dataset.id = product.id;
    remove.textContent = "O‘chirish";
    actions.append(edit, remove);
    row.append(info, price, actions);
    list.append(row);
  });
}

function resetProductForm() {
  editingProductId = null;
  productForm.reset();
  productForm.hidden = true;
}

document.querySelector("#show-product-form").addEventListener("click", () => {
  resetProductForm();
  productForm.hidden = false;
  productName.focus();
});

document.querySelector("#cancel-product").addEventListener("click", resetProductForm);

productForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = {
    name: productName.value.trim(),
    description: productDescription.value.trim(),
    price: Number(productPrice.value),
    category: productCategory.value,
  };
  if (!data.name || !data.description || data.price <= 0) return;

  if (editingProductId) {
    const product = products.find((item) => item.id === editingProductId);
    if (product) Object.assign(product, data);
  } else {
    products.push({ id: `product-${Date.now()}`, ...data });
  }

  localStorage.setItem("evos-products", JSON.stringify(products));
  renderProducts();
  renderDashboard();
  resetProductForm();
});

document.querySelector("#product-list").addEventListener("click", (event) => {
  const edit = event.target.closest(".edit-button");
  const remove = event.target.closest(".delete-button");

  if (edit) {
    const product = products.find((item) => item.id === edit.dataset.id);
    if (!product) return;
    editingProductId = product.id;
    productName.value = product.name;
    productDescription.value = product.description;
    productPrice.value = product.price;
    productCategory.value = product.category;
    productForm.hidden = false;
  }

  if (remove) {
    const product = products.find((item) => item.id === remove.dataset.id);
    if (!product || !window.confirm(`${product.name} o‘chirilsinmi?`)) return;
    products = products.filter((item) => item.id !== remove.dataset.id);
    localStorage.setItem("evos-products", JSON.stringify(products));
    renderProducts();
  }
});

window.addEventListener("storage", (event) => {
  if (event.key === "evos-orders") {
    try { orders = JSON.parse(event.newValue) || []; } catch { orders = []; }
    renderDashboard();
    renderOrders(document.querySelector("#order-search").value);
  }
  if (event.key === "evos-products") {
    try { products = JSON.parse(event.newValue) || []; } catch { products = []; }
    renderProducts();
  }
});
