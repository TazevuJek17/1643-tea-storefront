const products = [
  {id:"calm", name:"Chamomile Meadow", moment:"Everyday rituals", cue:"Soft & floral", price:8.9, description:"A gentle floral cup for a quiet pause in the day.", ingredients:"Chamomile flowers", water:95, time:"4–5", infusions:1},
  {id:"mint", name:"Garden Mint", moment:"After meals", cue:"Cool & herbal", price:8.9, description:"Clean mint notes for a fresh finish to lunch or dinner.", ingredients:"Mint leaves", water:95, time:"4–5", infusions:1},
  {id:"rose", name:"Rose Petal", moment:"Slow afternoons", cue:"Soft & fragrant", price:9.9, description:"A softly fragrant cup to pour when you have time to linger.", ingredients:"Rose petals", water:90, time:"4–5", infusions:1},
  {id:"citrus", name:"Orange & Ginger", moment:"Bright mornings", cue:"Zesty & warm", price:9.9, description:"Orange peel and warming ginger make a bright first cup.", ingredients:"Orange peel, ginger", water:95, time:"5–6", infusions:2},
  {id:"lavender", name:"Lavender Dusk", moment:"Evening cups", cue:"Floral & mellow", price:9.9, description:"A mellow floral cup for the end of the day.", ingredients:"Lavender flowers", water:90, time:"3–4", infusions:1},
  {id:"grain", name:"Roasted Grain", moment:"Cool days", cue:"Toasty & round", price:8.9, description:"Roasted notes made for pouring on a cool day.", ingredients:"Roasted grain; exact ingredient and allergen details pending", water:95, time:"5–6", infusions:2}
];
const plans = {"once":"One-time purchase", "monthly":"Every month · 10% off", "six":"Every 6 weeks · 10% off"};
const currency = new Intl.NumberFormat("en-US", {style:"currency", currency:"USD"});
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
let cart = load("1643-cart", []);
let lastOrder = load("1643-order", []);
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
function unitPrice(product, plan) {
  return Math.round(product.price * (plan === "once" ? 100 : 90)) / 100;
}
function updateCart() {
  save("1643-cart", cart);
  byId("count").textContent = cart.reduce((total, line) => total + line.qty, 0);
}
function add(id, plan, qty = 1) {
  const existing = cart.find(line => line.id === id && line.plan === plan);
  if (existing) existing.qty += qty;
  else cart.push({id, plan, qty});
  updateCart();
}
function openPanel(html) {
  panel.innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function renderCatalog() {
  const visible = products.filter(product => !filter || product.id === filter);
  catalog.innerHTML = visible.map(p => `<button type="button" class="card" data-id="${p.id}"><img src="assets/${p.id}.webp" alt="" width="512" height="512" loading="lazy"><span class="product-line"><span class="product-title">${p.name}</span><span class="product-price">${currency.format(p.price)}</span></span><span class="product-cue">${p.cue}</span></button>`).join("");
  for (const button of categories.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.id === (filter ?? "")));
  }
  byId("filter-status").textContent = visible.length === 1 ? "1 blend shown" : `${visible.length} blends shown`;
}
function showProduct(p) {
  const ingredientsPhoto = ["mint","citrus"].includes(p.id) ? "tea-fresh-botanicals" :
    ["rose","lavender","calm"].includes(p.id) ? "tea-floral-botanicals" : "tea-ingredients";
  openPanel(`<div class="detail"><img src="assets/${p.id}.webp" alt="${p.name} concept packaging" width="512" height="512"><div><p class="eyebrow">${p.moment}</p><h2 id="modal-title">${p.name}</h2><p>${p.description}</p><p id="product-price">${currency.format(p.price)}</p><p class="note">Concept product · Illustrative price and ingredients</p><div class="buy"><label for="plan">Purchase option</label><select id="plan">${Object.entries(plans).map(([key,label]) => `<option value="${key}">${label}</option>`).join("")}</select><button id="add" class="button">Add to demo bag</button></div></div>
  <div class="wide"><details open><summary>Ingredients &amp; sourcing</summary><dl><dt>Concept ingredients</dt><dd>${p.ingredients}</dd><dt>Origin &amp; proportions</dt><dd>Pending supplier confirmation</dd><dt>Caffeine</dt><dd>Pending confirmation</dd><dt>Allergens</dt><dd>See verified label when available</dd></dl><figure class="ingredient-figure"><img class="brew-photo" src="assets/${ingredientsPhoto}.webp" alt="" width="512" height="512" loading="lazy"><figcaption class="note">Botanical illustration</figcaption></figure></details><details><summary>Brewing guide</summary><dl><dt>Water</dt><dd>${p.water} °C</dd><dt>Steep</dt><dd>${p.time} min</dd><dt>Infusions</dt><dd>${p.infusions}</dd></dl><p class="note">Illustrative brewing instructions.</p><img class="brew-photo" src="assets/tea-brewing.webp" alt="Ceramic cup and tea strainer with steeping herbs" width="512" height="512" loading="lazy"></details></div></div>`);
  byId("plan").addEventListener("change", event => { byId("product-price").textContent = currency.format(unitPrice(p, event.target.value)); });
  byId("add").addEventListener("click", () => {
    add(p.id, byId("plan").value);
    showBag();
    showToast("Added to your demo bag.");
  });
}
function showBag() {
  let total = 0;
  const rows = cart.map((line,i) => {
    const p = lookup(line.id);
    const price = unitPrice(p,line.plan)*line.qty;
    total += price;
    return `<div class="cart-row"><img src="assets/${p.id}.webp" alt=""><div><strong>${p.name}</strong><label class="cart-plan">Purchase option <select data-plan-index="${i}" aria-label="Purchase option for ${p.name}">${Object.entries(plans).map(([key,label]) => `<option value="${key}"${key === line.plan ? " selected" : ""}>${label}</option>`).join("")}</select></label><p>${currency.format(price)}</p></div><div class="qty"><button data-index="${i}" data-change="-1" aria-label="Remove one ${p.name}">−</button><span>${line.qty}</span><button data-index="${i}" data-change="1" aria-label="Add one ${p.name}">+</button></div></div>`;
  });
  openPanel(`<h2 id="modal-title">Your demo bag</h2>${rows.join("") || "<p>Your bag is empty.</p>"}${cart.length ? `<p class="cart-total">Subtotal · ${currency.format(total)}</p><p class="note">Checkout records a demo order on this device. No payment is collected.</p><button class="button" id="checkout">Place demo order</button>` : ""}`);
  for (const select of panel.querySelectorAll("[data-plan-index]")) {
    select.addEventListener("change", () => {
      const index = Number(select.dataset.planIndex);
      const [line] = cart.splice(index, 1);
      add(line.id, select.value, line.qty);
      showBag();
      const replacement = cart.findIndex(item => item.id === line.id && item.plan === select.value);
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
    lastOrder.forEach(line => add(line.id,line.plan,line.qty));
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
catalog?.addEventListener("click", event => {
  const button = event.target.closest("[data-id]");
  if (button) showProduct(lookup(button.dataset.id));
});
byId("bag").addEventListener("click", showBag);
byId("account").addEventListener("click", () => showAccount());
byId("close").addEventListener("click", () => modal.close());
if (catalog) {
  categories.innerHTML = '<button type="button" class="moment" data-id="">All teas</button>' +
    products.map(p => `<button type="button" class="moment" data-id="${p.id}">${p.moment}</button>`).join("");
  const requestedBlend = new URLSearchParams(location.search).get("blend");
  if (lookup(requestedBlend)) filter = requestedBlend;
  renderCatalog();
}
updateCart();
