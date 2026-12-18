"use strict";

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

const cart = new Map();
const productGrid = document.querySelector("#shop .grid");
const cartItems = document.getElementById("cart-items");
const cartEmpty = document.getElementById("cart-empty");
const cartCount = document.getElementById("cart-count");
const cartSubtotal = document.getElementById("cart-subtotal");
const checkoutForm = document.getElementById("checkout-form");
const checkoutStatus = document.getElementById("checkout-status");
const placeOrderButton = document.getElementById("place-order");

function formatPrice(amount) {
  return money.format(amount);
}

function renderCart() {
  cartItems.replaceChildren();

  let itemCount = 0;
  let subtotal = 0;

  for (const [key, item] of cart) {
    itemCount += item.quantity;
    subtotal += item.price * item.quantity;

    const row = document.createElement("li");
    row.className = "cart-item";

    const details = document.createElement("div");
    details.className = "cart-item-details";

    const name = document.createElement("strong");
    name.textContent = item.name;

    const price = document.createElement("p");
    price.textContent = `${formatPrice(item.price)} / ${item.unit}`;
    details.append(name, price);

    const controls = document.createElement("div");
    controls.className = "cart-item-controls";

    const decrease = document.createElement("button");
    decrease.type = "button";
    decrease.className = "quantity-button";
    decrease.dataset.action = "decrease";
    decrease.dataset.key = key;
    decrease.setAttribute("aria-label", `Remove one ${item.name}`);
    decrease.textContent = "−";

    const quantity = document.createElement("span");
    quantity.className = "cart-item-quantity";
    quantity.textContent = String(item.quantity);
    quantity.setAttribute("aria-label", `Quantity ${item.quantity}`);

    const increase = document.createElement("button");
    increase.type = "button";
    increase.className = "quantity-button";
    increase.dataset.action = "increase";
    increase.dataset.key = key;
    increase.setAttribute("aria-label", `Add one ${item.name}`);
    increase.textContent = "+";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-item";
    remove.dataset.action = "remove";
    remove.dataset.key = key;
    remove.textContent = "Remove";

    controls.append(decrease, quantity, increase, remove);
    row.append(details, controls);
    cartItems.append(row);
  }

  cartCount.textContent = String(itemCount);
  cartEmpty.hidden = cart.size > 0;
  cartItems.hidden = cart.size === 0;
  cartSubtotal.textContent = formatPrice(subtotal);
  placeOrderButton.disabled = cart.size === 0;
}

productGrid.addEventListener("change", (event) => {
  if (!event.target.matches(".product-type")) {
    return;
  }

  const card = event.target.closest(".card");
  const priceLabel = card.querySelector(".product-price");
  const option = event.target.selectedOptions[0];

  priceLabel.textContent = event.target.value
    ? `${formatPrice(Number(option.dataset.price))} / ${option.dataset.unit}`
    : "Choose a type to see the price";
});

productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest(".add-to-cart");
  if (!addButton) {
    return;
  }

  const card = addButton.closest(".card");
  const status = card.querySelector(".product-status");
  const quantityInput = card.querySelector(".product-quantity");
  const quantity = Number(quantityInput.value);
  status.textContent = "";

  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    status.textContent = "Enter a whole quantity of at least 1.";
    quantityInput.focus();
    return;
  }

  const productSelect = card.querySelector(".product-type");
  if (!productSelect) {
    status.textContent = "This item has no available types.";
    return;
  }

  if (!productSelect.value) {
    status.textContent = "Choose an item type first.";
    productSelect.focus();
    return;
  }

  const option = productSelect.selectedOptions[0];
  const key = `${card.dataset.productId}:${productSelect.value}`;
  const name = `${card.dataset.productName} — ${option.dataset.label}`;
  const price = Number(option.dataset.price);
  const unit = option.dataset.unit;

  if (!Number.isSafeInteger(price) || price < 0 || !name || !unit) {
    status.textContent = "This item is missing valid product details.";
    return;
  }

  const existingItem = cart.get(key);
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.set(key, { name, price, unit, quantity });
  }

  status.textContent = `Added ${quantity} × ${name} to your cart.`;
  checkoutStatus.textContent = "";
  renderCart();
});

cartItems.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const item = cart.get(button.dataset.key);
  if (!item) {
    return;
  }

  if (button.dataset.action === "increase") {
    item.quantity += 1;
  } else if (button.dataset.action === "decrease") {
    item.quantity -= 1;
    if (item.quantity <= 0) {
      cart.delete(button.dataset.key);
    }
  } else if (button.dataset.action === "remove") {
    cart.delete(button.dataset.key);
  }

  checkoutStatus.textContent = "";
  renderCart();
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (cart.size === 0) {
    checkoutStatus.textContent = "Add at least one item before checkout.";
    return;
  }

  const subtotal = Array.from(cart.values())
    .reduce((sum, item) => sum + item.price * item.quantity, 0);
  const orderNumber = `DEMO-${Date.now().toString(36).toUpperCase()}`;

  checkoutStatus.textContent = `Demo COD order ${orderNumber} created for ${formatPrice(subtotal)}. No order was sent and no payment was collected.`;
  cart.clear();
  checkoutForm.reset();
  renderCart();
});

renderCart();
