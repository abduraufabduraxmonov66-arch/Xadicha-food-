const categoryButtons = document.querySelectorAll(".category");
const cartButton = document.querySelector(".cart-button");
const cartPanel = document.querySelector(".cart-panel");
const cartOverlay = document.querySelector(".cart-overlay");
const cartClose = document.querySelector(".cart-close");
const cartItems = document.querySelector(".cart-items");
const cartCount = document.querySelector(".cart-count");
const cartTotal = document.querySelector(".cart-total strong");
const checkoutButton = document.querySelector(".checkout-button");
const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");
const adminButton = document.querySelector(".admin-button");
const adminModal = document.querySelector(".admin-modal");
const adminLoginForm = document.querySelector("#admin-login-form");
const adminPassword = document.querySelector("#admin-password");
const adminError = document.querySelector(".admin-error");
const adminClose = document.querySelector(".admin-close");
const adminPanel = document.querySelector(".admin-panel");
const adminPanelClose = document.querySelector(".admin-panel-close");
const ordersList = document.querySelector(".orders-list");
const productGrid = document.querySelector(".product-grid");
const productForm = document.querySelector("#product-form");
const productName = document.querySelector("#product-name");
const productDescription = document.querySelector("#product-description");
const productPrice = document.querySelector("#product-price");
const productCategory = document.querySelector("#product-category");
const productAddToggle = document.querySelector(".product-add-toggle");
const productCancel = document.querySelector(".product-cancel");
const adminProductList = document.querySelector("#admin-product-list");
const addressModal = document.querySelector(".address-modal");
const addressForm = document.querySelector("#address-form");
const customerNameInput = document.querySelector("#customer-name-input");
const addressInput = document.querySelector("#address-input");
const phoneInput = document.querySelector("#phone-input");
const addressClose = document.querySelector(".address-close");
const receiptModal = document.querySelector(".receipt-modal");
const receiptClose = document.querySelector(".receipt-close");
const printButton = document.querySelector(".print-button");

let cart = [];
let orders = [];

try {
  orders = JSON.parse(localStorage.getItem("evos-orders")) || [];
} catch {
  orders = [];
}

let products = [];
let editingProductId = null;

function loadProducts() {
  const savedProducts = localStorage.getItem("evos-products");
  if (savedProducts) {
    try {
      products = JSON.parse(savedProducts);
      return;
    } catch {
      products = [];
    }
  }

  products = Array.from(document.querySelectorAll(".product-card")).map((card, index) => {
    const priceText = card.querySelector(".product-footer strong")?.textContent || "0";
    return {
      id: `product-${index + 1}`,
      name: card.querySelector("h3")?.textContent.trim() || "Mahsulot",
      description: card.querySelector("p")?.textContent.trim() || "",
      price: Number(priceText.replace(/\D/g, "")),
      category: card.dataset.category || "burger",
    };
  });
}

function saveProducts() {
  localStorage.setItem("evos-products", JSON.stringify(products));
}

function categoryIcon(category) {
  return {
    burger: "🍔",
    lavash: "🌯",
    pizza: "🍕",
    drink: "🥤",
  }[category] || "🍽️";
}

function renderProducts() {
  productGrid.textContent = "";

  products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.category = product.category;

    const image = document.createElement("div");
    image.className = "managed-product-image";
    image.setAttribute("aria-hidden", "true");
    image.textContent = categoryIcon(product.category);

    const name = document.createElement("h3");
    name.textContent = product.name;
    const description = document.createElement("p");
    description.textContent = product.description;
    const footer = document.createElement("div");
    footer.className = "product-footer";
    const price = document.createElement("strong");
    price.textContent = formatPrice(product.price);
    const button = document.createElement("button");
    button.className = "add-button";
    button.type = "button";
    button.dataset.name = product.name;
    button.dataset.price = String(product.price);
    button.setAttribute("aria-label", `${product.name} qo‘shish`);
    button.textContent = "+";

    footer.append(price, button);
    card.append(image, name, description, footer);
    productGrid.append(card);
  });

  renderAdminProducts();
  const activeCategory = document.querySelector(".category.active")?.dataset.category || "all";
  document.querySelectorAll(".product-card").forEach((card) => {
    card.classList.toggle(
      "hidden",
      activeCategory !== "all" && card.dataset.category !== activeCategory
    );
  });
}

function renderAdminProducts() {
  adminProductList.textContent = "";

  products.forEach((product) => {
    const row = document.createElement("div");
    row.className = "admin-product-row";

    const info = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = product.name;
    const description = document.createElement("p");
    description.textContent = `${categoryIcon(product.category)} ${product.description}`;
    info.append(name, description);

    const price = document.createElement("div");
    price.className = "admin-product-price";
    price.textContent = formatPrice(product.price);

    const actions = document.createElement("div");
    actions.className = "admin-product-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "admin-product-edit";
    edit.dataset.id = product.id;
    edit.textContent = "Tahrir";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "admin-product-delete";
    remove.dataset.id = product.id;
    remove.textContent = "O‘chirish";
    actions.append(edit, remove);

    row.append(info, price, actions);
    adminProductList.append(row);
  });
}

loadProducts();
renderProducts();

categoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    categoryButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");

    const category = button.dataset.category;
    document.querySelectorAll(".product-card").forEach((card) => {
      card.classList.toggle(
        "hidden",
        category !== "all" && card.dataset.category !== category
      );
    });
  });
});

function openCart() {
  cartPanel.classList.add("open");
  cartOverlay.classList.add("open");
  cartPanel.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartPanel.classList.remove("open");
  cartOverlay.classList.remove("open");
  cartPanel.setAttribute("aria-hidden", "true");
}

function formatPrice(price) {
  return new Intl.NumberFormat("uz-UZ").format(price) + " so‘m";
}

function renderCart() {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = itemCount;

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Savat bo‘sh</p>';
  } else {
    cartItems.innerHTML = cart
      .map(
        (item, index) => `
          <div class="cart-item">
            <div>
              <h4>${item.name}</h4>
              <p>${formatPrice(item.price * item.quantity)}</p>
            </div>
            <div class="quantity-controls">
              <button class="quantity-button decrease-item" type="button" data-index="${index}" aria-label="${item.name}ni kamaytirish">−</button>
              <span class="quantity-value">${item.quantity}</span>
              <button class="quantity-button increase-item" type="button" data-index="${index}" aria-label="${item.name}ni ko‘paytirish">+</button>
            </div>
          </div>
        `
      )
      .join("");
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartTotal.textContent = formatPrice(total);
  checkoutButton.disabled = cart.length === 0;

  document.querySelectorAll(".decrease-item").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.index);
      cart[index].quantity -= 1;
      if (cart[index].quantity === 0) {
        cart.splice(index, 1);
      }
      renderCart();
    });
  });

  document.querySelectorAll(".increase-item").forEach((button) => {
    button.addEventListener("click", () => {
      cart[Number(button.dataset.index)].quantity += 1;
      renderCart();
    });
  });
}

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".add-button");
  if (button) {
    const name = button.dataset.name;
    const price = Number(button.dataset.price);
    const existingItem = cart.find((item) => item.name === name);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ name, price, quantity: 1 });
    }
    renderCart();
    openCart();
  }
});

cartButton.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

checkoutButton.addEventListener("click", () => {
  if (cart.length === 0) return;
  closeCart();
  addressModal.classList.add("open");
  addressModal.setAttribute("aria-hidden", "false");
  addressInput.focus();
});

function closeAddressModal() {
  addressModal.classList.remove("open");
  addressModal.setAttribute("aria-hidden", "true");
  addressForm.reset();
}

addressClose.addEventListener("click", closeAddressModal);

addressModal.addEventListener("click", (event) => {
  if (event.target === addressModal) closeAddressModal();
});

addressForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const customerName = customerNameInput.value.trim();
  const address = addressInput.value.trim();
  const phone = phoneInput.value.trim();
  if (!customerName || !address || !phone) return;

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const receiptItems = document.querySelector(".receipt-items");
  const receiptDetails = document.querySelector(".receipt-details");
  const receiptTotal = document.querySelector(".receipt-total");
  const createdAt = new Date();
  const createdAtText = createdAt.toLocaleString("uz-UZ", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  document.querySelector(".receipt-number").textContent =
    `Buyurtma № EV-${Date.now().toString().slice(-6)}`;
  receiptItems.innerHTML = cart
    .map((item) => `
      <div class="receipt-row">
        <span>${item.name} × ${item.quantity}</span>
        <strong>${formatPrice(item.price * item.quantity)}</strong>
      </div>
    `)
    .join("");
  receiptDetails.textContent = "";
  const customerRow = document.createElement("div");
  customerRow.textContent = `Mijoz: ${customerName}`;
  const addressRow = document.createElement("div");
  addressRow.textContent = `Manzil: ${address}`;
  const phoneRow = document.createElement("div");
  phoneRow.textContent = `Telefon: ${phone}`;
  const dateRow = document.createElement("div");
  dateRow.textContent = `Sana: ${createdAtText}`;
  receiptDetails.append(customerRow, addressRow, phoneRow, dateRow);
  receiptTotal.innerHTML = `<span>Jami</span><strong>${formatPrice(total)}</strong>`;

  orders.unshift({
    number: document.querySelector(".receipt-number").textContent,
    customerName,
    address,
    phone,
    createdAt: createdAtText,
    createdAtISO: createdAt.toISOString(),
    status: "Yangi",
    items: cart.map((item) => ({ ...item })),
    total,
  });
  localStorage.setItem("evos-orders", JSON.stringify(orders));

  closeAddressModal();
  receiptModal.classList.add("open");
  receiptModal.setAttribute("aria-hidden", "false");
  cart = [];
  renderCart();
});

function closeReceiptModal() {
  receiptModal.classList.remove("open");
  receiptModal.setAttribute("aria-hidden", "true");
}

receiptClose.addEventListener("click", closeReceiptModal);
receiptModal.addEventListener("click", (event) => {
  if (event.target === receiptModal) closeReceiptModal();
});
printButton.addEventListener("click", () => window.print());

function closeAdminModal() {
  adminModal.classList.remove("open");
  adminModal.setAttribute("aria-hidden", "true");
  adminLoginForm.reset();
  adminError.textContent = "";
}

function closeAdminPanel() {
  adminPanel.classList.remove("open");
  adminPanel.setAttribute("aria-hidden", "true");
}

function renderOrders() {
  document.querySelector("#order-count").textContent = `${orders.length} ta`;

  const productTotals = {};
  const customers = new Set();
  let totalRevenue = 0;
  let totalItems = 0;
  let newOrders = 0;

  orders.forEach((order) => {
    totalRevenue += order.total;
    customers.add(order.phone);
    if (!order.status || order.status === "Yangi") newOrders += 1;
    order.items.forEach((item) => {
      totalItems += item.quantity;
      productTotals[item.name] = (productTotals[item.name] || 0) + item.quantity;
    });
  });

  document.querySelector("#revenue-count").textContent = formatPrice(totalRevenue);
  document.querySelector("#customer-count").textContent = `${customers.size} ta`;
  document.querySelector("#item-count").textContent = `${totalItems} ta`;
  document.querySelector("#new-order-count").textContent = `${newOrders} ta`;
  const productSummary = document.querySelector("#product-summary");
  productSummary.textContent = "";

  const sortedProducts = Object.entries(productTotals)
    .sort((first, second) => second[1] - first[1])
    .slice(0, 6);

  sortedProducts.forEach(([name, quantity]) => {
    const summary = document.createElement("span");
    summary.textContent = `${name}: ${quantity} ta`;
    productSummary.append(summary);
  });

  if (orders.length === 0) {
    ordersList.innerHTML = '<p class="empty-orders">Buyurtmalar hali yo‘q</p>';
    return;
  }

  ordersList.textContent = "";
  orders.forEach((order) => {
    const card = document.createElement("article");
    card.className = "order-card";

    const number = document.createElement("strong");
    number.textContent = order.number;

    const customerRow = document.createElement("div");
    customerRow.textContent = `Mijoz: ${order.customerName}`;

    const itemsRow = document.createElement("div");
    itemsRow.className = "order-items-detail";
    order.items.forEach((item) => {
      const itemRow = document.createElement("div");
      itemRow.className = "order-item-row";

      const itemName = document.createElement("span");
      itemName.textContent = `${item.name} × ${item.quantity}`;

      const itemPrice = document.createElement("strong");
      itemPrice.textContent = `${formatPrice(item.price)} / dona`;

      const itemTotal = document.createElement("span");
      itemTotal.textContent = `Jami: ${formatPrice(item.price * item.quantity)}`;

      itemRow.append(itemName, itemPrice, itemTotal);
      itemsRow.append(itemRow);
    });

    const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
    const quantityRow = document.createElement("div");
    quantityRow.textContent = `Mahsulotlar: ${itemCount} ta`;
    const addressRow = document.createElement("div");
    addressRow.textContent = `Manzil: ${order.address}`;
    const phoneRow = document.createElement("div");
    phoneRow.textContent = `Telefon: ${order.phone}`;
    const totalRow = document.createElement("div");
    totalRow.textContent = `Jami: ${formatPrice(order.total)}`;
    const dateRow = document.createElement("div");
    dateRow.textContent = `Sana: ${order.createdAt}`;
    const statusRow = document.createElement("label");
    statusRow.className = "order-status";
    statusRow.textContent = "Holati:";

    const statusSelect = document.createElement("select");
    ["Yangi", "Tayyorlanmoqda", "Yo‘lda", "Topshirildi"].forEach((status) => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      option.selected = (order.status || "Yangi") === status;
      statusSelect.append(option);
    });
    statusSelect.className = `status-select status-${(order.status || "Yangi").toLowerCase().replaceAll(" ", "-").replaceAll("‘", "")}`;
    statusSelect.addEventListener("change", () => {
      order.status = statusSelect.value;
      statusSelect.className = `status-select status-${statusSelect.value.toLowerCase().replaceAll(" ", "-").replaceAll("‘", "")}`;
      localStorage.setItem("evos-orders", JSON.stringify(orders));
      renderOrders();
    });
    statusRow.append(statusSelect);

    card.append(number, customerRow, itemsRow, quantityRow, addressRow, phoneRow, dateRow, statusRow, totalRow);
    ordersList.append(card);
  });
}

adminButton.addEventListener("click", () => {
  navLinks.classList.remove("open");
  adminModal.classList.add("open");
  adminModal.setAttribute("aria-hidden", "false");
  adminPassword.focus();
});

adminClose.addEventListener("click", closeAdminModal);
adminModal.addEventListener("click", (event) => {
  if (event.target === adminModal) closeAdminModal();
});

adminLoginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (adminPassword.value !== "12345") {
    adminError.textContent = "Parol noto‘g‘ri!";
    return;
  }

  closeAdminModal();
  renderOrders();
  adminPanel.classList.add("open");
  adminPanel.setAttribute("aria-hidden", "false");
});

adminPanelClose.addEventListener("click", closeAdminPanel);
adminPanel.addEventListener("click", (event) => {
  if (event.target === adminPanel) closeAdminPanel();
});

document.querySelectorAll(".admin-view-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".admin-view-button").forEach((item) => {
      item.classList.remove("active");
    });
    button.classList.add("active");

    const dashboardCards = document.querySelector(".dashboard-cards");
    const dashboardGrid = document.querySelector(".dashboard-grid");
    const productManager = document.querySelector("#product-manager");
    const panelTitle = document.querySelector("#admin-panel-title");

    if (button.dataset.view === "orders") {
      dashboardCards.hidden = false;
      dashboardGrid.hidden = false;
      productManager.hidden = true;
      panelTitle.textContent = "Buyurtmalar";
      dashboardGrid.scrollIntoView({ behavior: "smooth" });
      document.querySelector(".recent-orders").scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (button.dataset.view === "products") {
      dashboardCards.hidden = true;
      dashboardGrid.hidden = true;
      productManager.hidden = false;
      panelTitle.textContent = "Mahsulotlarni boshqarish";
      renderAdminProducts();
      document.querySelector(".admin-main").scrollTo({ top: 0, behavior: "smooth" });
    } else {
      dashboardCards.hidden = false;
      dashboardGrid.hidden = false;
      productManager.hidden = true;
      panelTitle.textContent = "Umumiy ko‘rinish";
      document.querySelector(".admin-main").scrollTo({ top: 0, behavior: "smooth" });
    }
  });
});

function resetProductForm() {
  editingProductId = null;
  productForm.reset();
  productForm.hidden = true;
  productAddToggle.textContent = "+ Yangi mahsulot";
}

productAddToggle.addEventListener("click", () => {
  if (!productForm.hidden) {
    resetProductForm();
    return;
  }

  editingProductId = null;
  productForm.reset();
  productForm.hidden = false;
  productName.focus();
});

productCancel.addEventListener("click", resetProductForm);

productForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const productData = {
    name: productName.value.trim(),
    description: productDescription.value.trim(),
    price: Number(productPrice.value),
    category: productCategory.value,
  };
  if (!productData.name || !productData.description || productData.price <= 0) return;

  if (editingProductId) {
    const product = products.find((item) => item.id === editingProductId);
    if (product) Object.assign(product, productData);
  } else {
    products.push({
      id: `product-${Date.now()}`,
      ...productData,
    });
  }

  saveProducts();
  renderProducts();
  resetProductForm();
});

adminProductList.addEventListener("click", (event) => {
  const editButton = event.target.closest(".admin-product-edit");
  const deleteButton = event.target.closest(".admin-product-delete");

  if (editButton) {
    const product = products.find((item) => item.id === editButton.dataset.id);
    if (!product) return;
    editingProductId = product.id;
    productName.value = product.name;
    productDescription.value = product.description;
    productPrice.value = String(product.price);
    productCategory.value = product.category;
    productForm.hidden = false;
    productName.focus();
  }

  if (deleteButton) {
    const product = products.find((item) => item.id === deleteButton.dataset.id);
    if (!product) return;
    if (!window.confirm(`${product.name} mahsulotini o‘chirish?`)) return;
    products = products.filter((item) => item.id !== deleteButton.dataset.id);
    saveProducts();
    renderProducts();
  }
});

menuButton.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    closeAddressModal();
    closeReceiptModal();
    closeAdminModal();
    closeAdminPanel();
  }
});

