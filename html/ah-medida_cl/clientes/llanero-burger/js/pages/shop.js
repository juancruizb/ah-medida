/* Catálogo y página de producto */
window.Pages = window.Pages || {};

Pages.shop = {
  async render(_, state) {
    const { esc } = UI;
    const cats = await API.get('/api/categories/');
    this.cats = cats;
    const s = state.shop;
    return `
<section class="page-top wrap pb-24">
  <div class="flex flex-wrap items-end justify-between gap-6">
    <div><p class="eyebrow">Tienda</p><h1 class="big-h mt-2">${s.offer ? 'Ofertas' : 'El menú'}</h1></div>
    <div class="w-full md:w-96 relative">
      <label for="q" class="sr-only">Buscar en el menú</label>
      <svg class="absolute left-4 top-1/2 -translate-y-1/2 text-mayo/50" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="q" type="search" class="input pl-11" placeholder="Busca: triple, pollo, queso…" value="${esc(s.search)}" autocomplete="off">
    </div>
  </div>

  <div class="mt-8 flex gap-2 overflow-x-auto pb-2 -mx-1 px-1" role="group" aria-label="Categorías">
    <button class="chip flex-none" data-cat="" aria-pressed="${!s.category}">Todo</button>
    ${cats.map(c => `<button class="chip flex-none" data-cat="${c.id}" aria-pressed="${s.category === c.id}">${esc(c.name)}</button>`).join('')}
  </div>

  <div class="mt-6 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
    <aside class="panel p-5 h-fit lg:sticky lg:top-28 grid gap-6" aria-label="Filtros">
      <div class="flex items-center justify-between"><p class="font-bold">Filtros</p><button id="clear" class="text-sm text-gold font-semibold min-h-[44px]">Limpiar</button></div>
      <div class="grid gap-3">
        <p class="text-sm font-semibold text-mayo/80">Precio</p>
        <div class="grid grid-cols-2 gap-3">
          <div class="field"><label for="min" class="text-xs!">Desde ($)</label><input id="min" type="number" min="0" step="0.5" inputmode="decimal" class="input" value="${esc(s.min)}" placeholder="0"></div>
          <div class="field"><label for="max" class="text-xs!">Hasta ($)</label><input id="max" type="number" min="0" step="0.5" inputmode="decimal" class="input" value="${esc(s.max)}" placeholder="30"></div>
        </div>
        <input id="max-range" type="range" min="1" max="30" step="0.5" value="${esc(s.max || 30)}" aria-label="Precio máximo">
      </div>
      <label class="opt"><span class="font-semibold">Solo ofertas</span><input id="offer" type="checkbox" ${s.offer ? 'checked' : ''}></label>
      <div class="field"><label for="ord">Ordenar por</label>
        <select id="ord" class="input">
          ${[['', 'Recomendado'], ['price-asc', 'Precio: menor a mayor'], ['price-desc', 'Precio: mayor a menor'], ['name', 'Nombre'], ['stock', 'Más disponibles']].map(([v, l]) => `<option value="${v}" ${s.ordering === v ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
      </div>
    </aside>
    <div>
      <p id="count" class="text-sm text-mayo/60 mb-4" aria-live="polite"></p>
      <div id="grid" class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">${Array(6).fill('<div class="skeleton rounded-[22px] aspect-[4/4.2]"></div>').join('')}</div>
    </div>
  </div>
</section>`;
  },
  mount(el, _, state) {
    const s = state.shop, $ = sel => UI.$(sel, el);
    let t, seq = 0;
    const load = async (animate = true) => {
      const my = ++seq;
      const qs = new URLSearchParams();
      if (s.category) qs.set('category', s.category);
      if (s.offer) qs.set('offer', '1');
      if (s.min) qs.set('min', s.min);
      if (s.max) qs.set('max', s.max);
      if (s.search) qs.set('search', s.search);
      if (s.ordering) qs.set('ordering', s.ordering);
      const list = await API.get('/api/products/?' + qs);
      if (my !== seq) return;
      $('#count').textContent = list.length === 1 ? '1 producto' : `${list.length} productos`;
      $('#grid').innerHTML = list.length ? list.map(p => UI.productCard(p, this.cats)).join('')
        : `<div class="col-span-full panel p-10 text-center"><p class="font-display text-4xl uppercase">Nada por aquí</p><p class="text-mayo/60 mt-2">Prueba con otra búsqueda o quita algún filtro.</p></div>`;
      UI.bindInteractions($('#grid'));
      if (animate && !UI.reduced()) gsap.from('#grid > *', { y: 30, opacity: 0, scale: .97, duration: .5, stagger: .05, ease: 'power3.out', clearProps: 'all' });
    };
    const debounced = () => { clearTimeout(t); t = setTimeout(load, 220); };

    UI.$$('[data-cat]', el).forEach(b => b.addEventListener('click', () => {
      s.category = b.dataset.cat; UI.$$('[data-cat]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); load();
    }));
    $('#q').addEventListener('input', e => { s.search = e.target.value.trim(); debounced(); });
    $('#min').addEventListener('input', e => { s.min = e.target.value; debounced(); });
    $('#max').addEventListener('input', e => { s.max = e.target.value; $('#max-range').value = e.target.value || 30; debounced(); });
    $('#max-range').addEventListener('input', e => { s.max = e.target.value === '30' ? '' : e.target.value; $('#max').value = s.max; debounced(); });
    $('#offer').addEventListener('change', e => { s.offer = e.target.checked; el.querySelector('h1').textContent = s.offer ? 'Ofertas' : 'El menú'; load(); });
    $('#ord').addEventListener('change', e => { s.ordering = e.target.value; load(); });
    $('#clear').addEventListener('click', () => { Object.assign(s, { category: '', offer: false, min: '', max: '', search: '', ordering: '' }); App.render(); });
    load(false);
  }
};

Pages.product = {
  async render(id) {
    const { esc, money } = UI;
    const [p, cats] = await Promise.all([API.get(`/api/products/${encodeURIComponent(id)}/`), API.get('/api/categories/')]);
    const related = (await API.get(`/api/products/?category=${p.category}`)).filter(x => x.id !== p.id).slice(0, 3);
    this.p = p;
    const cat = cats.find(c => c.id === p.category);
    const defSize = p.sizes.length ? (p.sizes.find(s => s.delta === 0) || p.sizes[0]).id : null;
    const delta = d => d === 0 ? 'Incluido' : (d > 0 ? '+' : '−') + money(Math.abs(d));
    const group = (title, hint, body) => body ? `<fieldset class="grid gap-2"><legend class="font-bold mb-2">${title} <span class="font-normal text-sm text-mayo/50">${hint}</span></legend>${body}</fieldset>` : '';
    const inCart = UI.Cart.qtyOf(p.id);
    const available = Math.max(p.stock - inCart, 0);
    // Productos con refresco incluido (p. ej. Pepito Navideño): "Hacer pedido" con la cantidad arriba,
    // luego el sabor del refresco, en lugar de combos y adicionales
    const refrescos = p.refrescos || [];
    const qtyHTML = `<div class="qty" aria-label="Cantidad">
            <button type="button" data-q="-1" aria-label="Quitar uno">−</button><output id="qty">1</output><button type="button" data-q="1" aria-label="Agregar uno">+</button>
          </div>`;
    return `
${p.video ? `<div class="product-bg" aria-hidden="true"><video id="product-video" src="${esc(p.video)}" poster="${esc(p.images[0])}" muted loop playsinline preload="metadata"></video></div>` : ''}
<section class="page-top wrap pb-16 relative z-10">
  <nav class="text-sm text-mayo/60 mb-6" aria-label="Ruta"><a href="#tienda" class="hover:text-gold">Tienda</a> / <span>${esc(cat ? cat.name : '')}</span></nav>
  <div class="grid gap-7 lg:gap-x-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-start">
    <!-- En el celular va primero el nombre y el precio, luego las fotos y luego las opciones;
         en escritorio las fotos quedan a la izquierda ocupando las dos filas -->
    <div class="lg:col-start-2 lg:row-start-1">
      <p class="eyebrow">${esc(cat ? cat.name : '')}</p>
      <h1 class="font-display uppercase leading-[.9] text-[clamp(48px,7vw,96px)] mt-2">${esc(p.name)}</h1>
      <p class="mt-4 text-lg text-mayo/75">${esc(p.description)}</p>
      <div class="mt-4">${UI.priceHTML(p, true)}</div>
    </div>

    <div class="lg:sticky lg:top-28 lg:col-start-1 lg:row-start-1 lg:row-span-2">
      <div class="relative rounded-[28px] overflow-hidden bg-black aspect-[4/3.4] border border-line">
        <img id="main-img" src="${esc(p.images[0])}" alt="${esc(p.name)}" class="w-full h-full object-cover">
        <div class="absolute top-4 left-4 flex gap-2">${p.offerPrice != null ? '<span class="badge badge-offer">Oferta</span>' : ''}${UI.stockBadge(p)}</div>
      </div>
      ${p.images.length > 1 ? `<div class="grid grid-cols-4 sm:grid-cols-5 gap-3 mt-4" role="group" aria-label="Galería">
        ${p.images.map((src, i) => `<button class="thumb" data-src="${esc(src)}" aria-current="${i === 0}" aria-label="Ver imagen ${i + 1}"><img src="${esc(src)}" alt=""></button>`).join('')}
      </div>` : ''}
    </div>

    <form id="pform" class="grid gap-7 lg:col-start-2 lg:row-start-2" novalidate>
      ${refrescos.length ? `<fieldset class="grid gap-2"><legend class="font-bold mb-2">Hacer pedido</legend>
        <div class="opt"><span class="font-semibold">${esc(p.name)}</span>${qtyHTML}</div>
      </fieldset>
      <hr class="border-line">
      ${group('Refresco', 'incluido, elige el sabor', `<div class="grid grid-cols-2 gap-2" id="refrescos">${refrescos.map(r => `<label class="opt"><span class="flex items-center gap-3"><input type="radio" name="refresco" value="${esc(r.id)}" required><span class="font-semibold">${esc(r.label)}</span></span></label>`).join('')}</div>`)}` : ''}
      ${group('Tamaño', 'elige uno', p.sizes.map(s => `<label class="opt"><span class="flex items-center gap-3"><input type="radio" name="size" value="${esc(s.id)}" ${s.id === defSize ? 'checked' : ''}><span class="font-semibold">${esc(s.label)}</span></span><span class="text-sm text-mayo/60">${delta(s.delta)}</span></label>`).join(''))}
      ${group('Promociones y combos', 'elige uno', p.combos.map((c, i) => `<label class="opt"><span class="flex items-center gap-3"><input type="radio" name="combo" value="${esc(c.id)}" ${i === 0 ? 'checked' : ''}><span><span class="font-semibold block">${esc(c.label)}</span>${c.desc ? `<span class="text-sm text-mayo/55">${esc(c.desc)}</span>` : ''}</span></span><span class="text-sm text-mayo/60 flex-none">${delta(c.delta)}</span></label>`).join(''))}
      ${group('Adicionales', 'sin costo, los que quieras', p.adicionales.length ? `<div class="grid sm:grid-cols-2 gap-2">${p.adicionales.map(a => `<label class="opt"><span class="flex items-center gap-3"><input type="checkbox" name="adicionales" value="${esc(a.id)}"><span class="font-semibold">${esc(a.label)}</span></span><span class="text-sm text-mayo/60">${a.price ? '+' + money(a.price) : 'Gratis'}</span></label>`).join('')}</div>` : '')}
      ${group('Extras', 'opcionales', p.extras.map(e => `<label class="opt"><span class="flex items-center gap-3"><input type="checkbox" name="extras" value="${esc(e.id)}"><span class="font-semibold">${esc(e.label)}</span></span><span class="text-sm text-mayo/60">+${money(e.price)}</span></label>`).join(''))}
      <div class="field"><label for="note">Indicaciones para la cocina (opcional)</label><textarea id="note" name="note" class="input" rows="2" maxlength="140" placeholder="Ej.: sin cebolla, término medio"></textarea></div>

      <div class="panel p-5 grid gap-4">
        <div class="flex items-center justify-between gap-4 flex-wrap">
          ${refrescos.length ? '' : qtyHTML}
          <div class="${refrescos.length ? 'ml-auto ' : ''}text-right"><p class="text-sm text-mayo/60">Total</p><p class="price text-4xl text-gold" id="total">—</p></div>
        </div>
        <p class="text-sm text-mayo/60" id="stock-note">${p.stock <= 0 ? 'No disponible por el momento.' : `Disponibles: ${available}${inCart ? ` (ya tienes ${inCart} en el carrito)` : ''}`}</p>
        <button class="btn w-full" id="add" ${available <= 0 ? 'disabled' : ''}>${p.stock <= 0 ? 'No disponible' : available <= 0 ? 'Sin más stock disponible' : 'Agregar al carrito'}</button>
      </div>
    </form>
  </div>
</section>
${related.length ? `<section class="wrap pb-24"><h2 class="font-display text-4xl md:text-5xl uppercase mb-8">También te puede gustar</h2><div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">${related.map(r => UI.productCard(r, cats)).join('')}</div></section>` : ''}`;
  },
  mount(el) {
    const p = this.p, form = UI.$('#pform', el);
    let qty = 1;
    const opts = () => {
      const fd = new FormData(form);
      return { size: fd.get('size'), combo: fd.get('combo'), refresco: fd.get('refresco'), extras: fd.getAll('extras'), adicionales: fd.getAll('adicionales') };
    };
    const avail = () => Math.max(p.stock - UI.Cart.qtyOf(p.id), 0);
    const update = () => {
      const line = UI.buildLine(p, opts(), qty, form.note.value.trim());
      const tot = UI.$('#total', el); const txt = p.price == null ? '—' : UI.money(line.unitPrice * qty); // sin precio = no disponible
      if (tot.textContent !== txt) { tot.textContent = txt; if (!UI.reduced()) gsap.fromTo(tot, { y: -8, opacity: .3 }, { y: 0, opacity: 1, duration: .3 }); }
      UI.$('#qty', el).textContent = qty;
    };
    form.addEventListener('change', update);
    UI.$$('[data-q]', el).forEach(b => b.addEventListener('click', () => {
      const n = qty + +b.dataset.q;
      if (n < 1) return;
      if (n > avail()) { UI.toast(`Solo quedan ${avail()} disponibles.`, 'err'); return; }
      qty = n; update();
    }));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if ((p.refrescos || []).length && !opts().refresco) {
        UI.toast('Elige el sabor del refresco.', 'err');
        UI.$('#refrescos input', el).focus();
        return;
      }
      try {
        UI.Cart.add(UI.buildLine(p, opts(), qty, form.note.value.trim()), p.stock);
        UI.toast(`${qty} × ${p.name} agregado al carrito`); UI.bumpCart();
        const btn = UI.$('#add', el);
        if (!UI.reduced()) gsap.fromTo(btn, { scale: .95 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.4)' });
        qty = 1; update();
        const a = avail(), inCart = UI.Cart.qtyOf(p.id);
        UI.$('#stock-note', el).textContent = `Disponibles: ${a} (ya tienes ${inCart} en el carrito)`;
        if (a <= 0) { btn.disabled = true; btn.textContent = 'Sin más stock disponible'; }
      } catch (err) { UI.toast(err.message, 'err'); }
    });
    // Video de fondo a la derecha (si el producto tiene): sin sonido y en bucle; con "reducir movimiento" queda la portada
    const video = UI.$('#product-video', el);
    if (video) {
      video.muted = true; // el atributo no siempre basta cuando el HTML se inserta por JS
      if (!UI.reduced()) video.play().catch(() => {}); // si el navegador lo bloquea, queda la portada
    }
    UI.$$('.thumb', el).forEach(t => t.addEventListener('click', () => {
      const img = UI.$('#main-img', el);
      UI.$$('.thumb', el).forEach(x => x.setAttribute('aria-current', x === t));
      if (UI.reduced()) { img.src = t.dataset.src; return; }
      gsap.to(img, { opacity: 0, scale: 1.04, duration: .2, onComplete: () => { img.src = t.dataset.src; gsap.to(img, { opacity: 1, scale: 1, duration: .35 }); } });
    }));
    update();
  }
};
