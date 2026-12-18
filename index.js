/* TechTronic demo store: one-page app, data kept in localStorage */
const $ = (s, r = document) => r.querySelector(s);
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '₱' + Number(n).toLocaleString('en-PH', { maximumFractionDigits: 2 });
const COLORS = { 'Computers & Laptops': '💻', 'Mobile Devices': '📱', 'Audio Equipment': '🎧', 'PC Components': '🖥️', 'Wearables': '⌚', 'Cameras & Photography': '📷' };

/* ---------- data (sample products, prices are made up) ---------- */
const SEED = [
  ['ASUS TUF Gaming A15', 49995, 'Computers & Laptops', '💻', 14, 'Gaming laptop with a 144Hz display and a tough chassis.', 58995, 4.8, '1.2k'],
  ['Apple AirPods 4', 8990, 'Audio Equipment', '🎧', 40, 'Wireless earbuds with a comfortable open-fit design.', 0, 4.7, '980'],
  ['Razer BlackWidow V4 X', 7495, 'PC Components', '⌨️', 22, 'Mechanical gaming keyboard with RGB and macro keys.', 0, 4.7, '731'],
  ['ASUS ROG Strix XG27ACS', 16995, 'PC Components', '🖥️', 9, '27-inch QHD gaming monitor with a fast refresh rate.', 0, 4.8, '623'],
  ['Samsung Galaxy A56', 17990, 'Mobile Devices', '📱', 30, 'Smartphone with a bright AMOLED display and all-day battery.', 0, 4.7, '2.5k'],
  ['PlayStation 5 Slim', 24990, 'Computers & Laptops', '🎮', 12, 'Console with a fast SSD and 4K gaming.', 0, 4.8, '1.9k'],
  ['WD My Passport SSD', 4290, 'PC Components', '💾', 45, 'Portable 1TB SSD for backups and fast transfers.', 0, 4.7, '842'],
  ['Logitech G102', 1095, 'PC Components', '🖱️', 80, 'Light wired gaming mouse with customizable RGB.', 0, 4.7, '872'],
  ['Sony WH-1000XM5', 17990, 'Audio Equipment', '🎧', 11, 'Over-ear headphones with strong noise cancelling.', 19990, 4.8, '1.1k'],
  ['Apple Watch SE', 14990, 'Wearables', '⌚', 16, 'Fitness and sleep tracking with calls and notifications.', 0, 4.6, '540'],
  ['Canon EOS R50', 41995, 'Cameras & Photography', '📷', 7, 'Compact mirrorless camera for photos and 4K video.', 0, 4.7, '310'],
  ['Xiaomi Redmi Note 14', 9999, 'Mobile Devices', '📱', 35, 'Budget phone with a big screen and fast charging.', 11999, 4.5, '760']
].map((a, i) => ({ id: i + 1, name: a[0], price: a[1], category: a[2], emoji: a[3], stock: a[4], desc: a[5], old: a[6], rating: a[7], reviews: a[8] }));

if (get('ver') !== 'techtronic') { set('products', SEED); set('ver', 'techtronic'); }
if (!get('users')) set('users', [{ id: 1, name: 'Admin', email: 'admin@techtronic.ph', password: 'admin123', role: 'admin' }]);
const P = () => get('products', []), C = () => get('cart', []), W = () => get('wishlist', []);
const U = () => get('currentUser', null), O = () => get('orders', []);
const prod = id => P().find(p => p.id === +id);
const color = () => '#f2f6f8';

/* ---------- helpers ---------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2000);
}
function totals() {
  const lines = C().map(i => ({ ...i, p: prod(i.id) })).filter(i => i.p);
  const sub = lines.reduce((s, i) => s + i.p.price * i.qty, 0);
  const ship = sub === 0 || sub >= 1500 ? 0 : 150;
  return { lines, sub, ship, total: sub + ship };
}
function addToCart(id, qty = 1) {
  const p = prod(id), cart = C(), ex = cart.find(i => i.id === +id);
  const have = ex ? ex.qty : 0;
  if (!p || p.stock < 1) return toast('Sold out');
  if (have + qty > p.stock) return toast(`Only ${p.stock} in stock`);
  ex ? ex.qty += qty : cart.push({ id: +id, qty });
  set('cart', cart); updateNav(); toast(`${p.name} added to cart`);
}
function updateNav() {
  const n = C().reduce((s, i) => s + i.qty, 0), w = W().length, u = U();
  $('#ccount').textContent = n || ''; $('#wcount').textContent = w || '';
  $('#userNav').innerHTML = u
    ? `${u.role === 'admin' ? '<a href="#/admin">Admin</a> ' : ''}<a href="#/profile">👤 ${esc(u.name.split(' ')[0])}</a> <button class="link" data-act="logout">Log out</button>`
    : '<a href="#/login">👤 Log in</a>';
}

/* ---------- views ---------- */
const stars = r => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));
const tile = p => `
  <article class="tile">
    ${p.old ? `<span class="off">-${Math.round((1 - p.price / p.old) * 100)}%</span>` : ''}
    <button class="heart ${W().includes(p.id) ? 'on' : ''}" data-act="wish" data-id="${p.id}" aria-label="Toggle wishlist for ${esc(p.name)}">${W().includes(p.id) ? '♥' : '♡'}</button>
    <a href="#/product/${p.id}"><div class="pic">${p.emoji}</div></a>
    <div class="info">
      <a href="#/product/${p.id}"><h3>${esc(p.name)}</h3></a>
      <span class="price">${money(p.price)}${p.old ? `<s>${money(p.old)}</s>` : ''}</span>
      <span class="rate"><i>${stars(p.rating || 0)}</i> ${p.rating ? `${p.rating} (${p.reviews})` : 'New'}</span>
      <button class="dark" data-act="add" data-id="${p.id}" ${p.stock < 1 ? 'disabled' : ''}>${p.stock < 1 ? 'Sold out' : '🛒 Add to Cart'}</button>
    </div>
  </article>`;

const views = {
  home() {
    const S = [
      { b: 'UP TO 50% OFF', h: 'Level Up Your Tech<br>with <em>TechTronic.</em>', s: 'Smarter. Faster. Better.', a: '💻📱🎧🎮', c: 'Shop the Deals', l: '#/deals' },
      { b: 'NEW ARRIVALS', h: 'Fresh Gear,<br>Ready to <em>Ship.</em>', s: 'The latest phones, cameras and wearables.', a: '📷⌚📱', c: 'Shop all products', l: '#/shop/All' },
      { b: 'FREE SHIPPING', h: 'Free Delivery<br>from <em>₱1,500.</em>', s: 'Across the Philippines, with a 7-day return policy.', a: '🚚📦', c: 'Start shopping', l: '#/shop/All' }
    ], s = S[state.slide % 3];
    return `
    <section class="banner">
      <div><span class="pill">${s.b}</span><h1>${s.h}</h1><p>${s.s}</p><a class="btn go" href="${s.l}">${s.c} →</a></div>
      <div class="ba" aria-hidden="true">${s.a}</div>
      <div class="dots">${[0, 1, 2].map(i => `<button class="${i === state.slide % 3 ? 'on' : ''}" data-act="slide" data-i="${i}" aria-label="Slide ${i + 1}"></button>`).join('')}</div>
    </section>
    <div class="cats">
      ${Object.entries(COLORS).map(([c, e]) => `<a href="#/shop/${encodeURIComponent(c)}"><span>${e}</span>${esc(c)}</a>`).join('')}
      <a class="all" href="#/shop/All"><span>▦</span>View All Categories →</a>
    </div>
    <div class="duo">
      <section><div class="sec"><h2>Featured Products</h2><a href="#/shop/All">View All →</a></div><div class="grid">${P().slice(0, 4).map(tile).join('')}</div></section>
      <section><div class="sec"><h2>Best Sellers</h2><a href="#/shop/All">View All →</a></div><div class="grid">${P().slice(4, 8).map(tile).join('')}</div></section>
    </div>
    <section class="trust">
      <div>🛡️ <b>Secure Payment</b><small>Your data is protected</small></div>
      <div>🚚 <b>Fast Delivery</b><small>Across the Philippines</small></div>
      <div>🎧 <b>24/7 Support</b><small>We're here to help</small></div>
      <div class="brand">TECH<span>TRONIC.</span><br><small>Your One-Stop Tech Store</small></div>
    </section>`;
  },

  deals() {
    const items = P().filter(p => p.old);
    return '<h2>Deals</h2>' + (items.length ? `<div class="grid">${items.map(tile).join('')}</div>` : '<p class="empty">No deals right now. Check back soon.</p>');
  },

  support() {
    return `<h2>Support</h2><div class="box"><h3>Shipping</h3><p>Free on orders of ₱1,500 and up. Otherwise a flat ₱150.</p><h3>Returns</h3><p>Return unused items within 7 days.</p><h3>Contact us</h3><p>support@techtronic.ph, chat is open 24/7 (demo).</p></div>`;
  },

  shop(cat) {
    state.cat = cat || state.cat || 'All';
    return `
    <h2>Shop</h2>
    <div class="tools">
      <input id="q" type="search" placeholder="Search products" aria-label="Search products" value="${esc(state.q)}">
      <select id="sort" aria-label="Sort">
        ${[['new', 'Newest'], ['low', 'Price: low to high'], ['high', 'Price: high to low'], ['az', 'Name A–Z']].map(([v, l]) => `<option value="${v}" ${state.sort === v ? 'selected' : ''}>${l}</option>`).join('')}
      </select>
    </div>
    <div class="chips" id="chips"></div>
    <div class="grid" id="grid"></div>`;
  },

  product(id) {
    const p = prod(id);
    if (!p) return '<p class="empty">Product not found. <a href="#/shop">Back to shop</a></p>';
    return `
    <p><a href="#/shop">← All products</a></p>
    <div class="detail">
      <div class="pic" style="background:${color(p)}">${p.emoji}</div>
      <div>
        <span class="cat">${esc(p.category)}</span>
        <h1 style="font-size:2.6rem">${esc(p.name)}</h1>
        <p class="price" style="font-size:1.5rem">${money(p.price)}</p>
        <p>${esc(p.desc)}</p>
        <p class="muted">${p.stock > 0 ? (p.stock <= 5 ? `Only ${p.stock} left` : 'In stock') : 'Sold out'}</p>
        <div class="row">
          <div class="qty"><button data-act="pq" data-d="-1" aria-label="Fewer">−</button><span id="pqty">1</span><button data-act="pq" data-d="1" aria-label="More">+</button></div>
          <button class="primary" data-act="addq" data-id="${p.id}" ${p.stock < 1 ? 'disabled' : ''}>Add to cart</button>
          <button data-act="wish" data-id="${p.id}">${W().includes(p.id) ? '♥ Saved' : '♡ Save for later'}</button>
        </div>
      </div>
    </div>`;
  },

  cart() {
    const t = totals();
    if (!t.lines.length) return '<h2>Your cart</h2><p class="empty">Your cart is empty. <a href="#/shop">Find something nice</a></p>';
    return `
    <h2>Your cart</h2>
    <div class="two">
      <div>${t.lines.map(i => `
        <div class="line">
          <div class="pic" style="background:${color(i.p)}">${i.p.emoji}</div>
          <div><h3>${esc(i.p.name)}</h3><span class="muted">${money(i.p.price)} each</span><br>
            <div class="qty"><button data-act="dec" data-id="${i.id}" aria-label="Fewer">−</button><span>${i.qty}</span><button data-act="inc" data-id="${i.id}" aria-label="More">+</button></div>
            <button class="link" data-act="rm" data-id="${i.id}">Remove</button></div>
          <strong>${money(i.p.price * i.qty)}</strong>
        </div>`).join('')}</div>
      ${summary(t)}
    </div>`;
  },

  checkout() {
    const t = totals(), u = U() || {};
    if (!t.lines.length) return '<h2>Checkout</h2><p class="empty">Nothing to check out. <a href="#/shop">Go shopping</a></p>';
    return `
    <h2>Checkout</h2>
    <div class="two">
      <form id="checkoutForm" class="stack" novalidate>
        <label>Full name <input name="name" autocomplete="name" value="${esc(u.name)}"></label>
        <label>Email <input name="email" type="email" autocomplete="email" value="${esc(u.email)}"></label>
        <label>Shipping address <textarea name="address" rows="3" autocomplete="street-address"></textarea></label>
        <label>Payment <select name="pay"><option>Pay on delivery</option><option>Card (demo, not charged)</option></select></label>
        <div class="err" id="err"></div>
        <button class="primary">Place order · ${money(t.total)}</button>
      </form>
      ${summary(t, true)}
    </div>`;
  },

  wishlist() {
    const items = W().map(prod).filter(Boolean);
    return `<h2>Wishlist</h2>` + (items.length ? `<div class="grid">${items.map(tile).join('')}</div>` : '<p class="empty">Nothing saved yet. Tap ♡ on any product.</p>');
  },

  login() {
    return `
    <h2>Log in</h2>
    <form id="loginForm" class="stack" novalidate>
      <label>Email <input name="email" type="email" autocomplete="email"></label>
      <label>Password <input name="password" type="password" autocomplete="current-password"></label>
      <div class="err" id="err"></div>
      <button class="primary">Log in</button>
      <span class="muted">New here? <a href="#/register">Create an account</a>. Demo admin: admin@techtronic.ph / admin123</span>
    </form>`;
  },

  register() {
    return `
    <h2>Create account</h2>
    <form id="regForm" class="stack" novalidate>
      <label>Full name <input name="name" autocomplete="name"></label>
      <label>Email <input name="email" type="email" autocomplete="email"></label>
      <label>Password (6+ characters) <input name="password" type="password" autocomplete="new-password"></label>
      <div class="err" id="err"></div>
      <button class="primary">Create account</button>
    </form>`;
  },

  profile() {
    const u = U(); if (!u) return needLogin();
    const orders = O().filter(o => o.email === u.email).reverse();
    return `
    <h2>Your profile</h2>
    <form id="profileForm" class="stack" novalidate>
      <label>Full name <input name="name" value="${esc(u.name)}"></label>
      <label>Email <input value="${esc(u.email)}" disabled></label>
      <div class="err" id="err"></div>
      <button class="primary">Save changes</button>
    </form>
    <div class="section-head"><h2>Order history</h2></div>
    ${orders.length ? orders.map(o => `
      <div class="box" style="margin-bottom:1rem">
        <div class="row" style="justify-content:space-between"><strong>Order #${o.id}</strong><span class="muted">${new Date(o.date).toLocaleDateString()} · ${esc(o.status)}</span></div>
        <p class="muted">${o.items.map(i => `${esc(i.name)} × ${i.qty}`).join(', ')}</p>
        <strong>${money(o.total)}</strong>
      </div>`).join('') : '<p class="empty">No orders yet.</p>'}`;
  },

  admin() {
    const u = U();
    if (!u) return needLogin();
    if (u.role !== 'admin') return '<p class="empty">This page is for admins only.</p>';
    const e = P().find(p => p.id === state.edit) || {};
    return `
    <h2>Admin dashboard</h2>
    <div class="row" style="margin-bottom:1rem">
      <div class="box"><strong>${P().length}</strong><br><span class="muted">Products</span></div>
      <div class="box"><strong>${O().length}</strong><br><span class="muted">Orders</span></div>
      <div class="box"><strong>${money(O().reduce((s, o) => s + o.total, 0))}</strong><br><span class="muted">Revenue</span></div>
    </div>
    <h2>${e.id ? 'Edit product' : 'Add product'}</h2>
    <form id="prodForm" class="stack" novalidate>
      <label>Name <input name="name" value="${esc(e.name)}"></label>
      <label>Price <input name="price" type="number" min="0" step="0.01" value="${esc(e.price)}"></label>
      <label>Category <input name="category" list="cats" value="${esc(e.category)}"></label>
      <datalist id="cats">${Object.keys(COLORS).map(c => `<option>${c}</option>`).join('')}</datalist>
      <label>Emoji icon <input name="emoji" value="${esc(e.emoji || '📦')}"></label>
      <label>Stock <input name="stock" type="number" min="0" step="1" value="${esc(e.stock)}"></label>
      <label>Description <textarea name="desc" rows="2">${esc(e.desc)}</textarea></label>
      <div class="err" id="err"></div>
      <div class="row"><button class="primary">${e.id ? 'Save product' : 'Add product'}</button>${e.id ? '<button type="button" data-act="cancel">Cancel</button>' : ''}</div>
    </form>
    <div class="section-head"><h2>Products</h2></div>
    <div class="scroll"><table><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr>
      ${P().map(p => `<tr><td>${p.emoji} ${esc(p.name)}</td><td>${esc(p.category)}</td><td>${money(p.price)}</td><td>${p.stock}</td>
      <td><button data-act="edit" data-id="${p.id}">Edit</button> <button class="danger" data-act="del" data-id="${p.id}">Delete</button></td></tr>`).join('')}</table></div>
    <div class="section-head"><h2>Orders</h2></div>
    <div class="scroll"><table><tr><th>#</th><th>Customer</th><th>Total</th><th>Status</th></tr>
      ${O().slice().reverse().map(o => `<tr><td>${o.id}</td><td>${esc(o.name)}<br><span class="muted">${esc(o.email)}</span></td><td>${money(o.total)}</td>
      <td><select data-act="status" data-id="${o.id}">${['Processing', 'Shipped', 'Delivered'].map(s => `<option ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('') || '<tr><td colspan="4" class="muted">No orders yet.</td></tr>'}</table></div>`;
  }
};

function summary(t, compact) {
  return `<aside class="box sum">
    <h3>Order summary</h3>
    ${compact ? t.lines.map(i => `<div><span>${esc(i.p.name)} × ${i.qty}</span><span>${money(i.p.price * i.qty)}</span></div>`).join('') : ''}
    <div><span>Subtotal</span><span>${money(t.sub)}</span></div>
    <div><span>Shipping</span><span>${t.ship ? money(t.ship) : 'Free'}</span></div>
    <div class="total"><span>Total</span><span>${money(t.total)}</span></div>
    ${compact ? '' : '<a class="btn primary" style="width:100%;text-align:center;margin-top:.8rem" href="#/checkout">Checkout</a>'}
  </aside>`;
}
const needLogin = () => '<p class="empty">Please <a href="#/login">log in</a> to see this page.</p>';

/* ---------- shop grid (search, filter, sort) ---------- */
const state = { q: '', cat: 'All', sort: 'new', edit: null, slide: 0 };
function drawGrid() {
  const cats = ['All', ...new Set(P().map(p => p.category))];
  $('#chips').innerHTML = cats.map(c => `<button class="${state.cat === c ? 'on' : ''}" data-act="cat" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  let list = P().filter(p => (state.cat === 'All' || p.category === state.cat) && (p.name + p.desc + p.category).toLowerCase().includes(state.q.toLowerCase()));
  const sorts = { low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, az: (a, b) => a.name.localeCompare(b.name), new: (a, b) => b.id - a.id };
  list.sort(sorts[state.sort]);
  $('#grid').innerHTML = list.length ? list.map(tile).join('') : '<p class="empty">No products match. Try a different search.</p>';
}

/* ---------- router ---------- */
function render(keep) {
  const [, name = '', arg] = decodeURIComponent(location.hash.slice(1)).split('/');
  const view = views[name || 'home'] || views.home;
  $('#app').innerHTML = view(arg);
  if (name === 'shop') drawGrid();
  updateNav(); if (!keep) window.scrollTo(0, 0);
  document.querySelectorAll('.pills>a').forEach(a => a.classList.toggle('on', a.dataset.r === (name || 'home')));
  document.querySelectorAll('.dd').forEach(d => d.open = false);
}
window.addEventListener('hashchange', () => render());

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, id = +b.dataset.id, cart = C();
  const [, name] = location.hash.slice(1).split('/');
  if (act === 'add') addToCart(id);
  else if (act === 'addq') addToCart(id, +$('#pqty').textContent);
  else if (act === 'pq') $('#pqty').textContent = Math.max(1, +$('#pqty').textContent + +b.dataset.d);
  else if (act === 'inc') { const p = prod(id), i = cart.find(x => x.id === id); if (i.qty < p.stock) { i.qty++; set('cart', cart); render(1); } else toast(`Only ${p.stock} in stock`); }
  else if (act === 'dec') { const i = cart.find(x => x.id === id); i.qty--; set('cart', cart.filter(x => x.qty > 0)); render(1); }
  else if (act === 'rm') { set('cart', cart.filter(x => x.id !== id)); render(1); }
  else if (act === 'wish') {
    const w = W(), on = w.includes(id);
    set('wishlist', on ? w.filter(x => x !== id) : [...w, id]);
    toast(on ? 'Removed from wishlist' : 'Saved to wishlist'); render(1);
  }
  else if (act === 'slide') { state.slide = +b.dataset.i; render(1); }
  else if (act === 'cat') { state.cat = b.dataset.cat; history.replaceState(null, '', '#/shop/' + encodeURIComponent(state.cat)); drawGrid(); }
  else if (act === 'logout') { localStorage.removeItem('currentUser'); location.hash = '#/'; render(); }
  else if (act === 'edit') { state.edit = id; render(); window.scrollTo(0, 0); }
  else if (act === 'cancel') { state.edit = null; render(); }
  else if (act === 'del' && confirm('Delete this product?')) { set('products', P().filter(p => p.id !== id)); render(1); }
});

document.ad
