/* Panel de administración (solo rol admin) */
window.Pages = window.Pages || {};

Pages.admin = {
  tab: 'productos', orderFilter: '',
  render() {
    return `<section class="page-top wrap pb-24">
      <div class="flex flex-wrap items-end justify-between gap-6">
        <div><p class="eyebrow">Administración</p><h1 class="big-h mt-2">Panel</h1></div>
        <button class="btn" id="new-p">+ Nuevo producto</button>
      </div>
      <div id="stats" class="grid gap-4 grid-cols-2 lg:grid-cols-4 mt-10"></div>
      <div class="flex gap-2 mt-10 mb-6" role="tablist">
        <button class="tab" role="tab" data-tab="productos" aria-selected="${this.tab === 'productos'}">Productos</button>
        <button class="tab" role="tab" data-tab="pedidos" aria-selected="${this.tab === 'pedidos'}">Pedidos</button>
      </div>
      <div id="adm-body" class="panel overflow-hidden"></div>
    </section>`;
  },
  mount(el) {
    const { esc, money, $, $$ } = UI;
    const body = $('#adm-body', el);
    let products = [], orders = [], cats = [];
    const statusLabel = s => s[0].toUpperCase() + s.slice(1);

    async function loadAll() {
      [products, orders, cats] = await Promise.all([API.get('/api/products/'), API.get('/api/orders/'), API.get('/api/categories/')]);
      drawStats(); draw();
    }
    function drawStats() {
      const sales = orders.reduce((s, o) => s + o.total, 0);
      const st = [
        ['Pedidos pendientes', orders.filter(o => o.status === 'pendiente').length],
        ['Pedidos totales', orders.length],
        ['Ventas registradas', money(sales)],
        ['Productos con poco stock', products.filter(p => p.stock <= 5).length]
      ];
      $('#stats', el).innerHTML = st.map(([l, v]) => `<div class="panel p-5"><p class="text-sm text-mayo/60">${l}</p><p class="price text-4xl mt-2 ${l.includes('poco') && v ? 'text-ketchup' : 'text-gold'}">${v}</p></div>`).join('');
    }
    const draw = () => (Pages.admin.tab === 'productos' ? drawProducts() : drawOrders());

    function drawProducts() {
      body.innerHTML = `<div class="overflow-x-auto"><table class="tbl stack">
        <thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Oferta</th><th>Stock</th><th class="text-right">Acciones</th></tr></thead>
        <tbody>${products.map(p => `<tr data-id="${p.id}">
          <td data-l="Producto"><span class="flex items-center gap-3"><img src="${esc(p.images[0])}" alt="" class="w-12 h-12 rounded-xl object-cover flex-none"><b>${esc(p.name)}</b></span></td>
          <td data-l="Categoría">${esc((cats.find(c => c.id === p.category) || {}).name || p.category)}</td>
          <td data-l="Precio">${money(p.price)}</td>
          <td data-l="Oferta">${p.offerPrice != null ? `<span class="text-gold font-semibold">${money(p.offerPrice)}</span>` : '<span class="text-mayo/40">—</span>'}</td>
          <td data-l="Stock"><div class="qty"><button data-s="-1" aria-label="Restar stock de ${esc(p.name)}">−</button><input type="number" min="0" value="${p.stock}" class="w-14 bg-transparent text-center font-bold ${p.stock <= 5 ? 'text-ketchup' : ''}" aria-label="Stock de ${esc(p.name)}" data-stock><button data-s="1" aria-label="Sumar stock de ${esc(p.name)}">+</button></div></td>
          <td data-l="Acciones" class="text-right whitespace-nowrap"><button class="btn btn-ghost btn-sm" data-edit>Editar</button> <button class="btn btn-danger btn-sm" data-del>Borrar</button></td>
        </tr>`).join('')}</tbody></table></div>`;
    }

    function drawOrders() {
      const f = Pages.admin.orderFilter, list = f ? orders.filter(o => o.status === f) : orders;
      body.innerHTML = `<div class="p-4 flex gap-2 flex-wrap border-b border-line">${[['', 'Todos'], ['pendiente', 'Pendientes'], ['enviado', 'Enviados'], ['entregado', 'Entregados']].map(([v, l]) => `<button class="chip" data-of="${v}" aria-pressed="${f === v}">${l} (${v ? orders.filter(o => o.status === v).length : orders.length})</button>`).join('')}</div>
      ${list.length ? `<div class="overflow-x-auto"><table class="tbl stack">
        <thead><tr><th>Pedido</th><th>Fecha</th><th>Cliente</th><th>Total</th><th>Estado</th><th></th></tr></thead>
        <tbody>${list.map(o => `<tr data-code="${esc(o.code)}">
          <td data-l="Pedido"><b class="text-gold">${esc(o.code)}</b></td>
          <td data-l="Fecha">${UI.date(o.createdAt)}</td>
          <td data-l="Cliente">${esc(o.shipping.name)}<span class="block text-xs text-mayo/50">${o.shipping.method === 'retiro' ? 'Retiro' : 'Delivery · ' + esc(o.shipping.city)}</span></td>
          <td data-l="Total"><b>${money(o.total)}</b></td>
          <td data-l="Estado"><select class="input min-h-[40px]! py-1! w-40" data-status aria-label="Estado de ${esc(o.code)}">${['pendiente', 'enviado', 'entregado'].map(s => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${statusLabel(s)}</option>`).join('')}</select></td>
          <td data-l=""><button class="btn btn-ghost btn-sm" data-view>Ver</button></td>
        </tr>`).join('')}</tbody></table></div>` : '<p class="p-10 text-center text-mayo/60">No hay pedidos con ese estado.</p>'}`;
    }

    // Eventos
    $$('[data-tab]', el).forEach(t => t.addEventListener('click', () => {
      Pages.admin.tab = t.dataset.tab; $$('[data-tab]', el).forEach(x => x.setAttribute('aria-selected', x === t)); draw();
      if (!UI.reduced()) gsap.from(body, { y: 16, opacity: 0, duration: .35 });
    }));
    $('#new-p', el).addEventListener('click', () => productForm());

    body.addEventListener('click', async e => {
      const of = e.target.closest('[data-of]'); if (of) { Pages.admin.orderFilter = of.dataset.of; drawOrders(); return; }
      const tr = e.target.closest('tr'); if (!tr) return;
      if (tr.dataset.id) {
        const p = products.find(x => x.id === +tr.dataset.id);
        if (e.target.closest('[data-s]')) return setStock(p, p.stock + +e.target.closest('[data-s]').dataset.s);
        if (e.target.closest('[data-edit]')) return productForm(p);
        if (e.target.closest('[data-del]')) {
          if (!(await UI.confirmBox('Borrar producto', `¿Seguro que quieres borrar “${p.name}”? Esta acción no se puede deshacer.`, 'Borrar', true))) return;
          try { await API.del(`/api/products/${p.id}/`); UI.toast('Producto borrado'); loadAll(); } catch (err) { UI.toast(err.message, 'err'); }
        }
      } else if (tr.dataset.code && e.target.closest('[data-view]')) orderDetail(orders.find(o => o.code === tr.dataset.code));
    });
    body.addEventListener('change', async e => {
      const tr = e.target.closest('tr'); if (!tr) return;
      if (e.target.matches('[data-stock]')) setStock(products.find(x => x.id === +tr.dataset.id), parseInt(e.target.value, 10));
      if (e.target.matches('[data-status]')) {
        try { await API.patch(`/api/orders/${encodeURIComponent(tr.dataset.code)}/status/`, { status: e.target.value }); UI.toast(`${tr.dataset.code}: ${statusLabel(e.target.value)}`); loadAll(); }
        catch (err) { UI.toast(err.message, 'err'); }
      }
    });
    async function setStock(p, v) {
      if (!Number.isInteger(v) || v < 0) { UI.toast('El stock debe ser un entero desde 0.', 'err'); return draw(); }
      try { await API.patch(`/api/products/${p.id}/stock/`, { stock: v }); p.stock = v; drawStats(); drawProducts(); } catch (err) { UI.toast(err.message, 'err'); }
    }

    function orderDetail(o) {
      UI.modal(`<div class="flex justify-between items-start gap-4"><div><p class="eyebrow">Pedido</p><h2 class="price text-4xl text-gold">${esc(o.code)}</h2></div><button class="icon-btn" data-close aria-label="Cerrar">✕</button></div>
        <p class="text-sm text-mayo/60 mt-1">${UI.date(o.createdAt)} · <span class="status st-${o.status}">${statusLabel(o.status)}</span></p>
        <ul class="grid gap-2 mt-6 text-sm">${o.items.map(i => `<li class="flex justify-between gap-4"><span><b>${i.qty} × ${esc(i.name)}</b>${i.options ? `<span class="block text-mayo/55">${esc(i.options)}</span>` : ''}${i.note ? `<span class="block text-mayo/45 italic">“${esc(i.note)}”</span>` : ''}</span><span>${money(i.unitPrice * i.qty)}</span></li>`).join('')}</ul>
        <div class="border-t border-line mt-4 pt-4 text-sm grid gap-1"><div class="flex justify-between"><span>Subtotal</span><span>${money(o.subtotal)}</span></div><div class="flex justify-between"><span>Delivery</span><span>${money(o.delivery)}</span></div><div class="flex justify-between font-bold text-lg"><span>Total</span><span class="text-gold">${money(o.total)}</span></div></div>
        <div class="mt-6 text-sm grid gap-1 text-mayo/75"><p><b class="text-mayo">${esc(o.shipping.name)}</b> · ${esc(o.shipping.phone)} · ${esc(o.shipping.email)}</p>
        <p>${o.shipping.method === 'retiro' ? 'Retiro en tienda' : 'Delivery: ' + esc(o.shipping.address) + ', ' + esc(o.shipping.city)}${o.shipping.reference ? ' (' + esc(o.shipping.reference) + ')' : ''}</p>
        <p>Pago: ${esc(o.shipping.payment)}</p>${o.shipping.notes ? `<p>Notas: ${esc(o.shipping.notes)}</p>` : ''}</div>`);
    }

    // Formulario crear/editar
    const toLines = (arr, key) => (arr || []).map(x => `${x.label} | ${x[key]}`).join('\n');
    const parseLines = (txt, key) => txt.split('\n').map(l => l.trim()).filter(Boolean).map((l, i) => {
      const [label, num] = l.split('|').map(s => s.trim());
      const slug = (label || 'op').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'op-' + i;
      return { id: slug, label, [key]: Number(num) || 0, ...(key === 'delta' ? { desc: '' } : {}) };
    });
    function productForm(p) {
      const isNew = !p; p = p || { name: '', category: cats[0].id, price: '', offerPrice: null, stock: 10, description: '', featured: false, images: [API.images()[0]], sizes: [], combos: [], extras: [], adicionales: [] };
      let imgs = [...p.images];
      const lib = [...new Set([...API.images(), ...imgs])];
      const ta = (name, label, val, hint) => `<div class="field"><label for="f-${name}">${label} <span class="font-normal text-mayo/45">${hint}</span></label><textarea id="f-${name}" name="${name}" class="input" rows="3" placeholder="Etiqueta | precio">${esc(val)}</textarea></div>`;
      UI.modal(`<div class="flex justify-between items-start gap-4"><h2 class="font-display text-4xl uppercase">${isNew ? 'Nuevo producto' : 'Editar producto'}</h2><button class="icon-btn" data-close aria-label="Cerrar">✕</button></div>
        <form id="pf" class="grid gap-4 mt-6" novalidate>
          ${UI.field('name', 'Nombre', `value="${esc(p.name)}"`)}
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="field"><label for="f-category">Categoría</label><select id="f-category" name="category" class="input">${cats.map(c => `<option value="${c.id}" ${c.id === p.category ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select><p class="err" data-err="category"></p></div>
            ${UI.field('stock', 'Stock', `type="number" min="0" step="1" value="${esc(p.stock)}"`)}
            ${UI.field('price', 'Precio ($)', `type="number" min="0" step="0.01" value="${esc(p.price)}"`)}
            ${UI.field('offerPrice', 'Precio de oferta ($, opcional)', `type="number" min="0" step="0.01" value="${esc(p.offerPrice ?? '')}"`)}
          </div>
          <div class="field"><label for="f-description">Descripción</label><textarea id="f-description" name="description" class="input" rows="3">${esc(p.description)}</textarea></div>
          <label class="opt"><span class="font-semibold">Destacado en la portada</span><input type="checkbox" name="featured" ${p.featured ? 'checked' : ''}></label>
          <div class="field"><span class="text-sm font-semibold text-mayo/80">Imágenes <span class="font-normal text-mayo/45">toca para elegir; la primera es la principal</span></span>
            <div id="imgs" class="grid grid-cols-4 sm:grid-cols-6 gap-2"></div>
            <label class="btn btn-ghost btn-sm w-fit cursor-pointer mt-2">Subir imagen<input type="file" accept="image/*" id="up" class="sr-only"></label>
            <p class="err" id="img-err"></p>
          </div>
          <details class="panel p-4"><summary class="font-bold cursor-pointer min-h-[32px]">Tamaños, combos, adicionales y extras</summary>
            <div class="grid gap-4 mt-4">
              ${ta('sizes', 'Tamaños', toLines(p.sizes, 'delta'), 'Etiqueta | diferencia de precio')}
              ${ta('combos', 'Promociones y combos', toLines(p.combos, 'delta'), 'Etiqueta | diferencia de precio')}
              ${ta('adicionales', 'Adicionales', toLines(p.adicionales, 'price'), 'Etiqueta | precio (0 = gratis)')}
              ${ta('extras', 'Extras', toLines(p.extras, 'price'), 'Etiqueta | precio')}
            </div>
          </details>
          <p class="err" id="pf-err" role="alert"></p>
          <div class="flex gap-3 justify-end"><button type="button" class="btn btn-ghost" data-close>Cancelar</button><button class="btn">${isNew ? 'Crear producto' : 'Guardar cambios'}</button></div>
        </form>`, {
        onMount(m, close) {
          const form = $('#pf', m), grid = $('#imgs', m);
          const drawImgs = () => {
            grid.innerHTML = lib.map(src => { const i = imgs.indexOf(src); return `<button type="button" class="thumb relative" data-img="${esc(src)}" aria-current="${i >= 0}" aria-label="Imagen"><img src="${esc(src)}" alt="">${i >= 0 ? `<span class="absolute top-1 left-1 badge bg-gold text-ink px-2!">${i + 1}</span>` : ''}</button>`; }).join('');
          };
          grid.addEventListener('click', e => {
            const b = e.target.closest('[data-img]'); if (!b) return; const src = b.dataset.img, i = imgs.indexOf(src);
            if (i >= 0) { if (imgs.length > 1) imgs.splice(i, 1); else $('#img-err', m).textContent = 'Debe quedar al menos una imagen.'; } else imgs.push(src);
            drawImgs();
          });
          $('#up', m).addEventListener('change', e => {
            const file = e.target.files[0]; if (!file) return;
            const img = new Image(), url = URL.createObjectURL(file);
            img.onload = () => {
              const c = document.createElement('canvas'), s = Math.min(1, 700 / Math.max(img.width, img.height));
              c.width = img.width * s; c.height = img.height * s; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
              const data = c.toDataURL('image/jpeg', .8); lib.unshift(data); imgs.unshift(data); URL.revokeObjectURL(url); drawImgs();
            };
            img.onerror = () => { $('#img-err', m).textContent = 'No se pudo leer esa imagen.'; };
            img.src = url;
          });
          drawImgs();
          form.addEventListener('submit', async e => {
            e.preventDefault(); $('#pf-err', m).textContent = '';
            ['name', 'category', 'price', 'offerPrice', 'stock'].forEach(n => UI.setErr(form, n, ''));
            const f = form.elements;
            const data = {
              name: f.name.value, category: f.category.value, price: f.price.value, offerPrice: f.offerPrice.value, stock: f.stock.value === '' ? NaN : Number(f.stock.value),
              description: f.description.value, featured: f.featured.checked, images: imgs,
              sizes: parseLines(f.sizes.value, 'delta'), combos: parseLines(f.combos.value, 'delta'), adicionales: parseLines(f.adicionales.value, 'price'), extras: parseLines(f.extras.value, 'price')
            };
            try {
              if (isNew) await API.post('/api/products/', data); else await API.put(`/api/products/${p.id}/`, data);
              UI.toast(isNew ? 'Producto creado' : 'Cambios guardados'); close(); loadAll();
            } catch (err) {
              $('#pf-err', m).textContent = err.message;
              if (err.fields) { Object.entries(err.fields).forEach(([k, v]) => UI.setErr(form, k, v)); const first = form.elements[Object.keys(err.fields)[0]]; first && first.focus(); }
            }
          });
        }
      });
    }

    loadAll();
  }
};
