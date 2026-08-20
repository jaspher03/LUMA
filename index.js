/* ---------- Product data ---------- */
const PRODUCTS = [
  { id: 1, name: "Audeze Maxwell 2",        cat: "headsets",       price: 249.99, icon: "fa-headphones-simple" },
  { id: 2, name: "Arctis Nova Pro Omni",    cat: "headsets",       price: 349.99, icon: "fa-headphones-simple" },
  { id: 3, name: "BlackShark V2 Pro",       cat: "headsets",       price: 179.99, icon: "fa-headphones-simple" },
  { id: 4, name: "Astro A50 X",             cat: "headsets",       price: 299.99, icon: "fa-headphones-simple" },
  { id: 5, name: "Redragon H510",           cat: "headsets",       price: 39.99,  icon: "fa-headphones-simple" },
  { id: 6, name: "Nova Edge 5G",            cat: "phones",         price: 699.99, icon: "fa-mobile-screen-button" },
  { id: 7, name: "Pixel Aura 9",            cat: "phones",         price: 899.99, icon: "fa-mobile-screen-button" },
  { id: 8, name: "Halo Lite",               cat: "phones",         price: 449.99, icon: "fa-mobile-screen-button" },
  { id: 9, name: "Chrono Steel",            cat: "watches",        price: 129.99, icon: "fa-clock" },
  { id: 10, name: "Pulse Fit Band",         cat: "watches",        price: 89.99,  icon: "fa-clock" },
  { id: 11, name: "Aria Gold Edition",      cat: "watches",        price: 219.99, icon: "fa-clock" },
  { id: 12, name: "Drift Sport",            cat: "watches",        price: 99.99,  icon: "fa-clock" },
  { id: 13, name: "Vortex TKL Mechanical",  cat: "computer-parts", price: 89.99,  icon: "fa-keyboard" },
  { id: 14, name: "Glide Wireless Mouse",   cat: "computer-parts", price: 49.99,  icon: "fa-computer-mouse" },
  { id: 15, name: "PrismRGB 27\" Monitor",  cat: "computer-parts", price: 279.99, icon: "fa-display" },
  { id: 16, name: "CoreFlow SSD 2TB",       cat: "computer-parts", price: 129.99, icon: "fa-hard-drive" },
];

const CATEGORY_LABEL = {
  headsets: "Headsets", phones: "Phones", watches: "Watches", "computer-parts": "Computer Parts"
};

let cart = [];        // [{id, qty}]
let activeCategory = "all";
let searchTerm = "";
let sliderIndex = 0;

/* ---------- Helpers ---------- */
const $ = (sel) => document.querySelector(sel);
const money = (n) => n.toFixed(2);

function productCardHTML(p) {
  return `
  <article class="product-card" data-id="${p.id}">
    <div class="product-visual"><i class="fa-solid ${p.icon}"></i></div>
    <p class="product-cat">${CATEGORY_LABEL[p.cat]}</p>
    <h3>${p.name}</h3>
    <p class="product-price">$${money(p.price)}</p>
    <button class="add-btn" data-add="${p.id}"><i class="fa-solid fa-plus"></i> Add to cart</button>
  </article>`;
}

/* ---------- Featured slider ---------- */
function renderFeatured() {
  const track = $("#featuredTrack");
  const featured = PRODUCTS.slice(0, 8);
  track.innerHTML = featured.map(productCardHTML).join("");
}

function slide(dir) {
  const track = $("#featuredTrack");
  const cardWidth = 240 + 20; // width + gap
  const visible = Math.floor(track.parentElement.offsetWidth / cardWidth) || 1;
  const maxIndex = Math.max(0, track.children.length - visible);
  sliderIndex = Math.min(Math.max(sliderIndex + dir, 0), maxIndex);
  track.style.transform = `translateX(-${sliderIndex * cardWidth}px)`;
}

/* ---------- Catalog grid ---------- */
function renderGrid() {
  const grid = $("#productGrid");
  const empty = $("#emptyState");
  const filtered = PRODUCTS.filter(p => {
    const matchCat = activeCategory === "all" || p.cat === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });
  grid.innerHTML = filtered.map(productCardHTML).join("");
  empty.hidden = filtered.length !== 0;
}

/* ---------- Cart ---------- */
function addToCart(id) {
  const line = cart.find(c => c.id === id);
  if (line) line.qty += 1;
  else cart.push({ id, qty: 1 });
  renderCart();
  showToast(id);
}

function changeQty(id, delta) {
  const line = cart.find(c => c.id === id);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) cart = cart.filter(c => c.id !== id);
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  renderCart();
}

function renderCart() {
  const wrap = $("#cartItems");
  const totalEl = $("#cartTotal");
  const countEl = $("#cartCount");
  const totalQty = cart.reduce((s, c) => s + c.qty, 0);
  countEl.textContent = totalQty;

  if (cart.length === 0) {
    wrap.innerHTML = `<p class="empty-cart">Your cart is empty.</p>`;
    totalEl.textContent = "0.00";
    return;
  }

  let total = 0;
  wrap.innerHTML = cart.map(c => {
    const p = PRODUCTS.find(pr => pr.id === c.id);
    const lineTotal = p.price * c.qty;
    total += lineTotal;
    return `
    <div class="cart-item">
      <div class="product-visual"><i class="fa-solid ${p.icon}"></i></div>
      <div class="cart-item-info">
        <h4>${p.name}</h4>
        <span>$${money(lineTotal)}</span>
        <div class="qty-controls">
          <button data-qty-down="${p.id}">−</button>
          <span>${c.qty}</span>
          <button data-qty-up="${p.id}">+</button>
          <button class="remove-item" data-remove="${p.id}"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
    </div>`;
  }).join("");
  totalEl.textContent = money(total);
}

function showToast(id) {
  const p = PRODUCTS.find(pr => pr.id === id);
  $("#toastTitle").textContent = "Added to cart";
  $("#toastBody").textContent = p.name;
  const toast = $("#toast");
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 2400);
}

function checkout() {
  if (cart.length === 0) return;
  cart = [];
  renderCart();
  toggleCart(false);
  $("#toastTitle").textContent = "Thank you! 🎉";
  $("#toastBody").textContent = "Your order has been placed.";
  const toast = $("#toast");
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 3000);
}

/* ---------- Cart drawer open/close ---------- */
function toggleCart(force) {
  const drawer = $("#cartDrawer");
  const overlay = $("#overlay");
  const open = force !== undefined ? force : !drawer.classList.contains("open");
  drawer.classList.toggle("open", open);
  overlay.classList.toggle("show", open);
}

/* ---------- Event wiring ---------- */
document.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();
  renderFeatured();
  renderGrid();
  renderCart();

  $("#prevBtn").addEventListener("click", () => slide(-1));
  $("#nextBtn").addEventListener("click", () => slide(1));

  $("#searchInput").addEventListener("input", (e) => {
    searchTerm = e.target.value;
    renderGrid();
  });

  $("#categoryRail").addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    renderGrid();
  });

  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) addToCart(Number(add.dataset.add));

    const up = e.target.closest("[data-qty-up]");
    if (up) changeQty(Number(up.dataset.qtyUp), 1);

    const down = e.target.closest("[data-qty-down]");
    if (down) changeQty(Number(down.dataset.qtyDown), -1);

    const remove = e.target.closest("[data-remove]");
    if (remove) removeFromCart(Number(remove.dataset.remove));
  });

  $("#cartToggle").addEventListener("click", () => toggleCart());
  $("#cartClose").addEventListener("click", () => toggleCart(false));
  $("#overlay").addEventListener("click", () => toggleCart(false));
  $("#checkoutBtn").addEventListener("click", checkout);

  $("#navToggle").addEventListener("click", () => {
    $("#mainNav").classList.toggle("open");
  });
  document.querySelectorAll(".main-nav a").forEach(a =>
    a.addEventListener("click", () => $("#mainNav").classList.remove("open"))
  );

  window.addEventListener("scroll", () => {
    $("#siteHeader").classList.toggle("scrolled", window.scrollY > 20);
  });

  const cursor = $("#glowCursor");
  window.addEventListener("pointermove", (e) => {
    cursor.style.left = e.clientX + "px";
    cursor.style.top = e.clientY + "px";
  });
});
