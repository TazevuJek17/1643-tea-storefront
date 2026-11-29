const plans = {"once":"One-time purchase", "monthly":"Every month · 10% off", "six":"Every 6 weeks · 10% off"};
const currency = new Intl.NumberFormat("en-US", {style:"currency", currency:"USD"});
const planOptions = (product, selected) => Object.entries(plans)
  .filter(([key]) => product.subscription || key === "once")
  .map(([key, label]) => `<option value="${key}"${key === selected ? " selected" : ""}>${label}</option>`).join("");
const byId = (id) => document.getElementById(id);
const panel = byId("panel");
const modal = byId("modal");
const lookup = (id) => products.find(product => product.id === id);
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Session interactions still work. */ }
}
function loadLines(key) {
  return load(key, []).filter(line => lookup(line.id)).map(line => ({
    ...line,
    size: line.size === "small" ? "small" : "large",
  }));
}
let cart = loadLines("1643-cart");
let lastOrder = loadLines("1643-order");
let reminder = load("1643-reminder", false);
let filter = null;
let toastTimer;
const categories = byId("categories");
const catalog = byId("catalog");

function showToast(message) {
  byId("toast").textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { byId("toast").textContent = ""; }, 2800);
}
function unitPrice(variant, plan) {
  const cents = Math.round(variant.price * 100);
  return (plan === "once" ? cents : Math.round(cents * 0.9)) / 100;
}
function updateCart() {
  save("1643-cart", cart);
  byId("count").textContent = cart.reduce((total, line) => total + line.qty, 0);
}
function add(id, size, plan, qty = 1) {
  const existing = cart.find(line => line.id === id && line.size === size && line.plan === plan);
  if (existing) existing.qty += qty;
  else cart.push({id, size, plan, qty});
  updateCart();
}
function openPanel(html) {
  panel.innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function renderCatalog() {
  const visible = products.filter(product => !filter || product.moment === filter || product.id === filter);
  catalog.innerHTML = visible.map(p => {
    const { large, small } = p.variants;
    return `<a class="card product-link" href="product-${p.id}.html"><img src="assets/${large.photo}" alt="${large.alt}" width="${large.width}" height="${large.height}" loading="lazy"><span class="product-line"><span class="product-title">${p.name}</span></span><span class="product-cue">${p.flavor}</span><span class="product-sku">${p.sku}</span><span class="box-prices"><span>7 sachets <strong>${currency.format(small.price)}</strong></span><span>10 sachets <strong>${currency.format(large.price)}</strong></span></span></a>`;
  }).join("");
  for (const button of categories.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.id === (lookup(filter)?.moment ?? filter ?? "")));
  }
  byId("filter-status").textContent = visible.length === 1 ? "1 blend shown" : `${visible.length} blends shown`;
}
function mountProduct() {
  const buy = byId("product-buy");
  if (!buy) return;
  const product = lookup(document.body.dataset.product);
  const choice = product.subscription ? `<label for="plan">Purchase option</label><select id="plan">${planOptions(product,"once")}</select>` : "";
  const sizes = Object.entries(product.variants).map(([size, variant]) =>
    `<label class="box-choice"><input type="radio" name="box-size" value="${size}" ${size === "large" ? "checked" : ""}><span><strong>${size === "large" ? "Large" : "Small"} box</strong><span>7 g × ${variant.count} sachets</span></span></label>`
  ).join("");
  const price = byId("product-price");
  buy.innerHTML = `<fieldset id="box-size"><legend>Box size</legend><div class="box-choices">${sizes}</div></fieldset>` +
    choice + '<p class="selected-price"><span id="price-period"></span></p><button type="button" id="add" class="button">Add to demo bag</button>';
  const size = byId("box-size");
  const select = byId("plan");
  const photo = document.querySelector(".pdp-image");
  const selectedSize = () => size.querySelector("input:checked").value;
  const period = byId("price-period");
  period.before(price);
  period.parentElement.setAttribute("aria-live", "polite");
  function refreshPrice() {
    const plan = select?.value ?? "once";
    price.textContent = currency.format(unitPrice(product.variants[selectedSize()], plan));
    period.textContent = plan === "once" ? "per box" : plan === "monthly" ? "per box, every month" : "per box, every 6 weeks";
  }
  function refreshProduct() {
    const variant = product.variants[selectedSize()];
    photo.src = `assets/${variant.photo}`;
    photo.alt = variant.alt;
    photo.width = variant.width;
    photo.height = variant.height;
    byId("product-pack").textContent = `7 g × ${variant.count} sachets · ${variant.count * 7} g`;
    refreshPrice();
  }
  size.addEventListener("change", refreshProduct);
  select?.addEventListener("change", refreshPrice);
  byId("add").addEventListener("click", () => {
    add(product.id, selectedSize(), select?.value ?? "once");
    showBag();
    showToast("Added to your demo bag.");
  });
  refreshProduct();
}
function showBag() {
  let total = 0;
  const rows = cart.map((line,i) => {
    const p = lookup(line.id);
    const variant = p.variants[line.size];
    const price = unitPrice(variant,line.plan)*line.qty;
    total += price;
    return `<div class="cart-row"><img src="assets/${variant.photo}" alt=""><div><strong>${p.name}</strong><p>${line.size === "large" ? "Large" : "Small"} box · 7 g × ${variant.count}</p><label class="cart-plan">Purchase option <select data-plan-index="${i}" aria-label="Purchase option for ${p.name}, ${line.size} box">${planOptions(p,line.plan)}</select></label><p>${currency.format(price)}</p></div><div class="qty"><button data-index="${i}" data-change="-1" aria-label="Remove one ${p.name}, ${line.size} box">−</button><span>${line.qty}</span><button data-index="${i}" data-change="1" aria-label="Add one ${p.name}, ${line.size} box">+</button></div></div>`;
  });
  openPanel(`<h2 id="modal-title">Your demo bag</h2>${rows.join("") || "<p>Your bag is empty.</p>"}${cart.length ? `<p class="cart-total">Subtotal · ${currency.format(total)}</p><p class="note">Checkout records a demo order on this device. No payment is collected.</p><button class="button" id="checkout">Place demo order</button>` : ""}`);
  for (const select of panel.querySelectorAll("[data-plan-index]")) {
    select.addEventListener("change", () => {
      const index = Number(select.dataset.planIndex);
      const [line] = cart.splice(index, 1);
      add(line.id, line.size, select.value, line.qty);
      showBag();
      const replacement = cart.findIndex(item => item.id === line.id && item.size === line.size && item.plan === select.value);
      panel.querySelector(`[data-plan-index="${replacement}"]`)?.focus();
    });
  }
  panel.querySelectorAll("[data-change]").forEach(button => button.addEventListener("click", () => {
    const index = Number(button.dataset.index);
    cart[index].qty += Number(button.dataset.change);
    if (!cart[index].qty) cart.splice(index,1);
    updateCart();
    showBag();
    (panel.querySelector(`[data-index="${index}"][data-change="${button.dataset.change}"]`) || byId("close")).focus();
  }));
  byId("checkout")?.addEventListener("click", () => {
    lastOrder = cart.map(line => ({...line}));
    save("1643-order",lastOrder);
    cart = [];
    updateCart();
    showAccount("Demo order recorded.");
  });
}
function showAccount(message = "") {
  openPanel(`<h2 id="modal-title">Demo account</h2>${message ? `<p>${message}</p>` : ""}<p class="note">Saved on this device for the preview.</p><h3>Latest demo order</h3>${lastOrder.length ? `<ul>${lastOrder.map(line => `<li>${lookup(line.id).name} × ${line.qty} · ${plans[line.plan]}</li>`).join("")}</ul><button class="button" id="reorder">Add order to bag</button>` : "<p>Place a demo order to try reordering.</p>"}<p><label><input type="checkbox" id="reminder" ${reminder ? "checked" : ""}> Save refill reminder preference</label></p><p class="note">Demo preference only. No email or notification is sent.</p>`);
  byId("reorder")?.addEventListener("click", () => {
    lastOrder.forEach(line => add(line.id,line.size,line.plan,line.qty));
    showBag();
  });
  byId("reminder").addEventListener("change", event => {
    reminder = event.target.checked;
    save("1643-reminder",reminder);
  });
}
categories?.addEventListener("click", event => {
  const button = event.target.closest("[data-id]");
  if (!button) return;
  filter = button.dataset.id || null;
  renderCatalog();
});
byId("bag").addEventListener("click", showBag);
byId("account").addEventListener("click", () => showAccount());
byId("close").addEventListener("click", () => modal.close());
if (catalog) {
  categories.innerHTML = '<button type="button" class="moment" data-id="">All teas</button>' +
    [...new Set(products.map(p => p.moment))].map(moment => `<button type="button" class="moment" data-id="${moment}">${moment}</button>`).join("");
  const requestedBlend = new URLSearchParams(location.search).get("blend");
  if (lookup(requestedBlend)) filter = requestedBlend;
  renderCatalog();
}
updateCart();
mountProduct();
