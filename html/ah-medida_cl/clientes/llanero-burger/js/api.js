/* =====================================================================
   API simulada (mock) — mismo contrato que tendrá la API REST de Django.
   Toda la app usa SOLO   API.get / API.post / API.put / API.patch / API.del
   con rutas tipo "/api/products/". Para conectar Django más adelante,
   basta con reemplazar API.request() por un fetch() a BASE_URL + path.
   Los datos viven en localStorage (clave DB_KEY) y se siembran con SEED.
   ===================================================================== */
window.API = (function () {
  const DB_KEY = 'llb_db_v13';
  const TOKEN_KEY = 'llb_token';
  const LATENCY = 180;
  const mem = {};
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return mem[k] ?? null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  };

  // Hash de demostración (no criptográfico). En Django se usará el hasher del framework.
  const hash = s => { let h = 5381; for (const c of 'ahm$' + s) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0; return 'h' + h.toString(36); };
  const clone = o => JSON.parse(JSON.stringify(o));

  function seed() {
    const s = clone(SEED);
    s.users = s.users.map(u => ({ ...u, password: hash(u.password) }));
    s.sessions = {};
    return s;
  }
  let db;
  function load() {
    try { db = JSON.parse(store.get(DB_KEY)); } catch (e) { db = null; }
    if (!db || !db.products) { db = seed(); save(); }
  }
  function save() { store.set(DB_KEY, JSON.stringify(db)); }
  load();

  class ApiError extends Error { constructor(status, message, fields) { super(message); this.status = status; this.fields = fields || null; } }
  const fail = (s, m, f) => { throw new ApiError(s, m, f); };

  // ---------- helpers ----------
  const publicUser = u => u && ({ id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone, address: u.address, city: u.city });
  const currentUser = token => { const id = token && db.sessions[token]; return id ? db.users.find(u => u.id === id) || null : null; };
  const needAuth = ctx => ctx.user || fail(401, 'Debes iniciar sesión.');
  const needAdmin = ctx => { needAuth(ctx); if (ctx.user.role !== 'admin') fail(403, 'Solo para administradores.'); };
  const effPrice = p => (p.offerPrice != null && p.offerPrice < p.price ? p.offerPrice : p.price);
  const round = n => Math.round(n * 100) / 100;

  function validateProduct(b) {
    const f = {};
    if (!b.name || b.name.trim().length < 2) f.name = 'Escribe un nombre.';
    if (!db.categories.some(c => c.id === b.category)) f.category = 'Elige una categoría.';
    if (!(Number(b.price) > 0)) f.price = 'El precio debe ser mayor que 0.';
    if (b.offerPrice !== null && b.offerPrice !== '' && b.offerPrice !== undefined && !(Number(b.offerPrice) > 0 && Number(b.offerPrice) < Number(b.price))) f.offerPrice = 'La oferta debe ser menor que el precio.';
    if (!(Number.isInteger(Number(b.stock)) && Number(b.stock) >= 0)) f.stock = 'El stock es un entero desde 0.';
    if (Object.keys(f).length) fail(400, 'Revisa los campos marcados.', f);
  }
  function normProduct(b, base) {
    const n = v => (v === '' || v === null || v === undefined ? null : round(Number(v)));
    return {
      ...base, name: b.name.trim(), category: b.category, description: (b.description || '').trim(),
      price: round(Number(b.price)), offerPrice: n(b.offerPrice), stock: Number(b.stock), featured: !!b.featured,
      images: (b.images && b.images.length ? b.images : (base && base.images) || [SEED.images[0]]),
      sizes: b.sizes || [], combos: b.combos || [], adicionales: b.adicionales || [], extras: b.extras || []
    };
  }

  // ---------- rutas ----------
  const routes = [
    ['GET', '/api/categories/', () => db.categories],

    ['GET', '/api/products/', (ctx) => {
      const q = ctx.query; let list = db.products.slice();
      if (q.category) list = list.filter(p => p.category === q.category);
      if (q.offer === '1') list = list.filter(p => p.offerPrice != null || p.category === 'promociones'); // "Ofertas" = rebajas + promociones
      if (q.featured === '1') list = list.filter(p => p.featured);
      if (q.min) list = list.filter(p => effPrice(p) >= Number(q.min));
      if (q.max) list = list.filter(p => effPrice(p) <= Number(q.max));
      if (q.search) { const s = q.search.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); list = list.filter(p => (p.name + ' ' + p.description).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(s)); }
      const sorts = { 'price-asc': (a, b) => effPrice(a) - effPrice(b), 'price-desc': (a, b) => effPrice(b) - effPrice(a), name: (a, b) => a.name.localeCompare(b.name), stock: (a, b) => b.stock - a.stock };
      if (sorts[q.ordering]) list.sort(sorts[q.ordering]);
      return list;
    }],
    ['GET', '/api/products/:id/', ctx => db.products.find(p => p.id === +ctx.params.id) || fail(404, 'Producto no encontrado.')],
    ['POST', '/api/products/', ctx => {
      needAdmin(ctx); validateProduct(ctx.body);
      const p = normProduct(ctx.body, { id: db.nextProduct++ }); db.products.push(p); return p;
    }],
    ['PUT', '/api/products/:id/', ctx => {
      needAdmin(ctx); const i = db.products.findIndex(p => p.id === +ctx.params.id); if (i < 0) fail(404, 'Producto no encontrado.');
      validateProduct(ctx.body); db.products[i] = normProduct(ctx.body, db.products[i]); return db.products[i];
    }],
    ['PATCH', '/api/products/:id/stock/', ctx => {
      needAdmin(ctx); const p = db.products.find(p => p.id === +ctx.params.id) || fail(404, 'Producto no encontrado.');
      const s = Number(ctx.body.stock); if (!Number.isInteger(s) || s < 0) fail(400, 'Stock inválido.'); p.stock = s; return p;
    }],
    ['DELETE', '/api/products/:id/', ctx => {
      needAdmin(ctx); const i = db.products.findIndex(p => p.id === +ctx.params.id); if (i < 0) fail(404, 'Producto no encontrado.');
      db.products.splice(i, 1); return null;
    }],

    ['POST', '/api/auth/register/', ctx => {
      const b = ctx.body, f = {};
      if (!b.name || b.name.trim().length < 3) f.name = 'Escribe tu nombre completo.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email || '')) f.email = 'Correo no válido.';
      else if (db.users.some(u => u.email === b.email.toLowerCase())) f.email = 'Ya existe una cuenta con ese correo.';
      if (!b.password || b.password.length < 8) f.password = 'Mínimo 8 caracteres.';
      if (Object.keys(f).length) fail(400, 'Revisa los campos marcados.', f);
      const u = { id: db.nextUser++, name: b.name.trim(), email: b.email.toLowerCase(), password: hash(b.password), role: 'cliente', phone: b.phone || '', address: '', city: 'Caracas' };
      db.users.push(u); const token = Math.random().toString(36).slice(2) + Date.now().toString(36); db.sessions[token] = u.id;
      return { token, user: publicUser(u) };
    }],
    ['POST', '/api/auth/login/', ctx => {
      const { email = '', password = '' } = ctx.body;
      const u = db.users.find(u => u.email === email.toLowerCase().trim());
      if (!u || u.password !== hash(password)) fail(400, 'Correo o contraseña incorrectos.');
      const token = Math.random().toString(36).slice(2) + Date.now().toString(36); db.sessions[token] = u.id;
      return { token, user: publicUser(u) };
    }],
    ['POST', '/api/auth/logout/', ctx => { delete db.sessions[ctx.token]; return null; }],
    ['GET', '/api/auth/me/', ctx => publicUser(needAuth(ctx))],

    ['POST', '/api/orders/', ctx => {
      const { items = [], shipping = {} } = ctx.body;
      if (!items.length) fail(400, 'El carrito está vacío.');
      // Validación de stock (transacción: o todo o nada)
      const need = {};
      for (const it of items) need[it.productId] = (need[it.productId] || 0) + Number(it.qty);
      const problems = [];
      for (const [pid, q] of Object.entries(need)) {
        const p = db.products.find(p => p.id === +pid);
        if (!p) problems.push({ productId: +pid, available: 0, name: 'Producto eliminado' });
        else if (q > p.stock) problems.push({ productId: p.id, available: p.stock, name: p.name });
      }
      if (problems.length) fail(409, 'No hay stock suficiente para: ' + problems.map(x => `${x.name} (quedan ${x.available})`).join(', '), { stock: problems });
      // Precios recalculados en el "servidor"
      const lines = items.map(it => {
        const p = db.products.find(p => p.id === it.productId);
        const o = it.options || {};
        let unit = effPrice(p);
        const size = p.sizes.find(s => s.id === o.size); if (size) unit += size.delta;
        const combo = p.combos.find(c => c.id === o.combo); if (combo) unit += combo.delta;
        (o.extras || []).forEach(id => { const e = p.extras.find(e => e.id === id); if (e) unit += e.price; });
        (o.adicionales || []).forEach(id => { const a = p.adicionales.find(a => a.id === id); if (a) unit += a.price; });
        const refs = p.refrescos || [];
        const ref = refs.find(r => r.id === o.refresco); // incluido, no suma al precio
        if (refs.length && !ref) fail(400, `Elige el sabor del refresco para ${p.name}.`);
        const label = [size && size.label, combo && combo.label, ref && 'Refresco ' + ref.label, ...(o.extras || []).map(id => (p.extras.find(e => e.id === id) || {}).label), ...(o.adicionales || []).map(id => (p.adicionales.find(a => a.id === id) || {}).label)].filter(Boolean).join(' · ');
        return { productId: p.id, name: p.name, image: p.images[0], qty: Number(it.qty), unitPrice: round(Math.max(unit, 0)), options: label, note: it.note || '' };
      });
      for (const [pid, q] of Object.entries(need)) db.products.find(p => p.id === +pid).stock -= q;
      const subtotal = round(lines.reduce((s, l) => s + l.unitPrice * l.qty, 0));
      const delivery = shipping.method === 'retiro' ? 0 : 2;
      const order = { code: 'AHM-' + String(db.nextOrder++).padStart(6, '0'), userId: ctx.user ? ctx.user.id : null, createdAt: new Date().toISOString(), status: 'pendiente', items: lines, shipping, subtotal, delivery, total: round(subtotal + delivery) };
      db.orders.push(order);
      return order;
    }],
    ['GET', '/api/orders/mine/', ctx => { needAuth(ctx); return db.orders.filter(o => o.userId === ctx.user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)); }],
    ['GET', '/api/orders/', ctx => { needAdmin(ctx); return db.orders.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)); }],
    ['GET', '/api/orders/:code/', ctx => db.orders.find(o => o.code === ctx.params.code) || fail(404, 'Pedido no encontrado.')],
    ['PATCH', '/api/orders/:code/status/', ctx => {
      needAdmin(ctx); const o = db.orders.find(o => o.code === ctx.params.code) || fail(404, 'Pedido no encontrado.');
      if (!['pendiente', 'enviado', 'entregado'].includes(ctx.body.status)) fail(400, 'Estado inválido.');
      o.status = ctx.body.status; return o;
    }]
  ];

  function match(method, path) {
    const [p, qs] = path.split('?');
    for (const [m, pattern, fn] of routes) {
      if (m !== method) continue;
      const a = pattern.split('/'), b = p.split('/');
      if (a.length !== b.length) continue;
      const params = {}; let ok = true;
      for (let i = 0; i < a.length; i++) { if (a[i][0] === ':') params[a[i].slice(1)] = decodeURIComponent(b[i]); else if (a[i] !== b[i]) { ok = false; break; } }
      if (ok) return { fn, params, query: Object.fromEntries(new URLSearchParams(qs || '')) };
    }
    return null;
  }

  async function request(method, path, body) {
    await new Promise(r => setTimeout(r, LATENCY));
    load();
    const r = match(method, path); if (!r) throw new ApiError(404, 'Ruta no encontrada: ' + method + ' ' + path);
    const token = store.get(TOKEN_KEY);
    const ctx = { params: r.params, query: r.query, body: body ? clone(body) : {}, token, user: currentUser(token) };
    const out = r.fn(ctx);
    if (method !== 'GET') save();
    return out == null ? null : clone(out);
  }

  return {
    ApiError, effPrice, round,
    get: p => request('GET', p), post: (p, b) => request('POST', p, b), put: (p, b) => request('PUT', p, b), patch: (p, b) => request('PATCH', p, b), del: p => request('DELETE', p),
    setToken: t => (t ? store.set(TOKEN_KEY, t) : store.del(TOKEN_KEY)),
    reset() { store.del(DB_KEY); store.del(TOKEN_KEY); load(); },
    images: () => SEED.images
  };
})();
