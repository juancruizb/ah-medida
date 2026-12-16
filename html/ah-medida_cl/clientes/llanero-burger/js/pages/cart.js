/* Carrito, checkout y confirmación */
window.Pages = window.Pages || {};

Pages.cart = {
  async render() {
    const products = await API.get('/api/products/');
    const byId = Object.fromEntries(products.map(p => [p.id, p]));
    const notes = [];
    // Sincroniza el carrito con el catálogo actual (precios, existencia y stock)
    UI.Cart.items = UI.Cart.items.filter(it => { if (!byId[it.productId]) { notes.push(`${it.name} ya no está disponible y se quitó del carrito.`); return false; } return true; })
      .map(it => { const p = byId[it.productId]; const n = UI.buildLine(p, it.options, it.qty, it.note); n.key = it.key; return n; });
    const used = {};
    UI.Cart.items = UI.Cart.items.filter(it => {
      const p = byId[it.productId], left = p.stock - (used[p.id] || 0);
      if (left <= 0) { notes.push(`${it.name} se agotó y se quitó del carrito.`); return false; }
      if (it.qty > left) { notes.push(`Ajustamos ${it.name} a ${left} (es lo que queda).`); it.qty = left; }
      used[p.id] = (used[p.id] || 0) + it.qty; return true;
    });
    UI.Cart.save();
    this.byId = byId; this.notes = notes;
    return `<section class="page-top wrap pb-24 min-h-[70vh]">
      <p class="eyebrow">Tu pedido</p><h1 class="big-h mt-2">Carrito</h1>
      <div id="cart-body" class="mt-10"></div>
    </section>`;
  },
  mount(el) {
    const { esc, money, Cart } = UI, byId = this.byId, body = UI.$('#cart-body', el);
    this.notes.forEach(n => UI.toast(n, 'err'));
    const draw = () => {
      if (!Cart.items.length) {
        body.innerHTML = `<div class="panel p-10 md:p-16 text-center"><p class="font-display text-5xl uppercase">Está vacío</p><p class="text-mayo/60 mt-3">Agrega algo rico del menú y vuelve por aquí.</p><a href="#tienda" class="btn mt-8 magnetic">Ir a la tienda <span class="arrow">→</span></a></div>`;
        UI.bindInteractions(body); return;
      }
      const sub = Cart.subtotal();
      body.innerHTML = `<div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] items-start">
        <ul class="grid gap-4" id="lines">${Cart.items.map(it => {
          const p = byId[it.productId];
          return `<li class="panel p-4 flex gap-4 items-center flex-wrap sm:flex-nowrap" data-key="${esc(it.key)}">
            <a href="#producto-${it.productId}" class="w-24 h-24 rounded-2xl overflow-hidden flex-none bg-black"><img src="${esc(it.image)}" alt="" class="w-full h-full object-cover"></a>
            <div class="flex-1 min-w-[150px]">
              <a href="#producto-${it.productId}" class="font-display text-2xl uppercase leading-tight hover:text-gold">${esc(it.name)}</a>
              ${it.label ? `<p class="text-sm text-mayo/60">${esc(it.label)}</p>` : ''}
              ${it.note ? `<p class="text-sm text-mayo/50 italic">“${esc(it.note)}”</p>` : ''}
              <p class="text-sm text-mayo/60 mt-1">${money(it.unitPrice)} c/u · quedan ${p.stock}</p>
            </div>
            <div class="flex items-center gap-3 ml-auto">
              <div class="qty"><button data-a="dec" aria-label="Quitar uno">−</button><span>${it.qty}</span><button data-a="inc" aria-label="Agregar uno">+</button></div>
              <p class="price text-2xl w-24 text-right">${money(it.unitPrice * it.qty)}</p>
              <button class="icon-btn" data-a="rm" aria-label="Quitar ${esc(it.name)}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>
            </div>
          </li>`; }).join('')}</ul>
        <aside class="panel p-6 grid gap-4 lg:sticky lg:top-28">
          <p class="font-display text-3xl uppercase">Resumen</p>
          <div class="flex justify-between"><span class="text-mayo/70">Productos (${Cart.count()})</span><span class="font-semibold">${money(sub)}</span></div>
          <div class="flex justify-between"><span class="text-mayo/70">Delivery</span><span class="text-mayo/70 text-sm">2.00 $ o retiro gratis</span></div>
          <div class="border-t border-line pt-4 flex justify-between items-end"><span class="font-bold">Total</span><span class="price text-4xl text-gold">${money(sub)}</span></div>
          <a href="#checkout" class="btn w-full magnetic">Ir a pagar <span class="arrow">→</span></a>
          <a href="#tienda" class="text-center text-sm text-mayo/60 hover:text-gold min-h-[44px] grid place-items-center">Seguir comprando</a>
        </aside></div>`;
      UI.bindInteractions(body);
    };
    body.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const li = b.closest('[data-key]'), key = li.dataset.key, it = Cart.items.find(i => i.key === key), p = byId[it.productId];
      if (b.dataset.a === 'rm') {
        const done = () => { Cart.remove(key); draw(); UI.toast(`${it.name} quitado del carrito`); };
        UI.reduced() ? done() : gsap.to(li, { x: 60, opacity: 0, height: 0, padding: 0, margin: 0, duration: .35, ease: 'power2.in', onComplete: done });
        return;
      }
      try { Cart.setQty(key, it.qty + (b.dataset.a === 'inc' ? 1 : -1), p.stock); } catch (err) { UI.toast(err.message, 'err'); }
      draw();
    });
    draw();
  }
};

Pages.checkout = {
  async render() {
    if (!UI.Cart.items.length) return `<section class="page-top wrap pb-24 min-h-[60vh] grid place-items-center text-center"><div><p class="big-h">Nada que pagar</p><p class="text-mayo/60 mt-3">Tu carrito está vacío.</p><a href="#tienda" class="btn mt-8">Ir a la tienda</a></div></section>`;
    const { esc, money, field, Cart, Session } = UI;
    const u = Session.user;
    return `<section class="page-top wrap pb-24">
      <p class="eyebrow">Último paso</p><h1 class="big-h mt-2">Checkout</h1>
      ${u ? '' : `<p class="mt-4 text-mayo/70">¿Tienes cuenta? <a href="#login" class="text-gold font-semibold" id="co-login">Inicia sesión</a> para guardar este pedido en tu historial.</p>`}
      <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] items-start mt-10">
        <form id="co" class="grid gap-8" novalidate>
          <fieldset class="panel p-6 grid gap-4"><legend class="font-display text-3xl uppercase px-2">Tus datos</legend>
            <div class="grid gap-4 sm:grid-cols-2">
              ${field('name', 'Nombre y apellido', `autocomplete="name" value="${esc(u ? u.name : '')}"`)}
              ${field('phone', 'Teléfono', `type="tel" autocomplete="tel" inputmode="tel" placeholder="0414 1234567" value="${esc(u ? u.phone : '')}"`)}
            </div>
            ${field('email', 'Correo', `type="email" autocomplete="email" value="${esc(u ? u.email : '')}"`)}
          </fieldset>
          <fieldset class="panel p-6 grid gap-4"><legend class="font-display text-3xl uppercase px-2">Entrega</legend>
            <div class="grid sm:grid-cols-2 gap-3">
              <label class="opt"><span class="flex items-center gap-3"><input type="radio" name="method" value="delivery" checked><span><b class="block">Delivery</b><span class="text-sm text-mayo/60">Llega a tu puerta</span></span></span><span class="text-sm">2.00 $</span></label>
              <label class="opt"><span class="flex items-center gap-3"><input type="radio" name="method" value="retiro"><span><b class="block">Retiro en tienda</b><span class="text-sm text-mayo/60">Lo buscas tú</span></span></span><span class="text-sm">Gratis</span></label>
            </div>
            <div id="addr" class="grid gap-4">
              ${field('address', 'Dirección', `autocomplete="street-address" placeholder="Calle, edificio o casa, piso" value="${esc(u ? u.address : '')}"`)}
              <div class="grid gap-4 sm:grid-cols-2">
                <div class="field"><label for="f-city">Zona</label><select id="f-city" name="city" class="input"><option value="">Elige tu zona</option>${['Caracas', 'Chacao', 'Baruta', 'El Hatillo', 'Sucre', 'Los Teques'].map(c => `<option ${u && u.city === c ? 'selected' : ''}>${c}</option>`).join('')}</select><p class="err" data-err="city"></p></div>
                ${field('ref', 'Punto de referencia (opcional)', 'placeholder="Frente a la panadería"')}
              </div>
            </div>
          </fieldset>
          <fieldset class="panel p-6 grid gap-4"><legend class="font-display text-3xl uppercase px-2">Pago</legend>
            <div class="grid sm:grid-cols-2 gap-3">
              ${[['pago-movil', 'Pago móvil'], ['zelle', 'Zelle'], ['efectivo', 'Efectivo ($)'], ['punto', 'Punto de venta']].map(([v, l]) => `<label class="opt"><span class="flex items-center gap-3"><input type="radio" name="payment" value="${v}"><b>${l}</b></span></label>`).join('')}
            </div>
            <p class="err" data-err="payment"></p>
            ${field('notes', 'Notas del pedido (opcional)', 'maxlength="200"', 'textarea')}
            <p class="text-sm text-mayo/50">Demo: no se cobra nada. El pago se confirma al recibir el pedido.</p>
          </fieldset>
        </form>
        <aside class="panel p-6 grid gap-4 lg:sticky lg:top-28">
          <p class="font-display text-3xl uppercase">Tu pedido</p>
          <ul class="grid gap-3">${Cart.items.map(it => `<li class="flex gap-3 items-center"><img src="${esc(it.image)}" alt="" class="w-12 h-12 rounded-xl object-cover"><span class="flex-1 text-sm"><b>${it.qty} × ${esc(it.name)}</b>${it.label ? `<span class="block text-mayo/55">${esc(it.label)}</span>` : ''}</span><span class="text-sm font-semibold">${money(it.unitPrice * it.qty)}</span></li>`).join('')}</ul>
          <div class="border-t border-line pt-4 grid gap-2">
            <div class="flex justify-between"><span class="text-mayo/70">Subtotal</span><span>${money(Cart.subtotal())}</span></div>
            <div class="flex justify-between"><span class="text-mayo/70">Delivery</span><span id="ship">2.00 $</span></div>
            <div class="flex justify-between items-end mt-2"><span class="font-bold">Total</span><span class="price text-4xl text-gold" id="co-total">${money(Cart.subtotal() + 2)}</span></div>
          </div>
          <button form="co" class="btn w-full" id="pay">Confirmar pedido</button>
          <p class="err" id="co-err" role="alert"></p>
        </aside>
      </div>
    </section>`;
  },
  mount(el, _, state) {
    const form = UI.$('#co', el); if (!form) return;
    const { Cart } = UI;
    const lg = UI.$('#co-login', el); lg && lg.addEventListener('click', () => { state.returnTo = 'checkout'; });
    const isDelivery = () => form.elements.method.value === 'delivery';
    const req = m => v => v ? '' : m;
    const rules = {
      name: [req('Escribe tu nombre.'), v => /^[\p{L}][\p{L} .'-]{2,}$/u.test(v) ? '' : 'Usa solo letras (mínimo 3).'],
      phone: [req('Escribe tu teléfono.'), v => /^(\+?58|0)?4(12|14|16|24|26|22)\d{7}$/.test(v.replace(/[\s()-]/g, '')) ? '' : 'Usa un número venezolano, por ejemplo 0414 1234567.'],
      email: [req('Escribe tu correo.'), v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Correo no válido.'],
      address: [v => !isDelivery() || v.length >= 10 ? '' : 'Escribe una dirección completa (mínimo 10 caracteres).'],
      city: [v => !isDelivery() || v ? '' : 'Elige tu zona.']
    };
    UI.liveValidate(form, rules);
    const sync = () => {
      const d = isDelivery();
      UI.$('#addr', el).hidden = !d;
      UI.$('#ship', el).textContent = d ? '2.00 $' : 'Gratis';
      UI.$('#co-total', el).textContent = UI.money(Cart.subtotal() + (d ? 2 : 0));
    };
    form.addEventListener('change', e => { if (e.target.name === 'method') sync(); if (e.target.name === 'payment') UI.setErr(form, 'payment', ''); });
    sync();
    form.addEventListener('submit', async e => {
      e.preventDefault();
      UI.$('#co-err', el).textContent = '';
      let ok = UI.validate(form, rules);
      if (!form.elements.payment.value) { ok = false; UI.$('[data-err="payment"]', el).textContent = 'Elige cómo vas a pagar.'; }
      if (!ok) { UI.toast('Revisa los campos marcados.', 'err'); return; }
      const btn = UI.$('#pay', el); btn.disabled = true; btn.textContent = 'Procesando…';
      const f = form.elements;
      try {
        const order = await API.post('/api/orders/', {
          items: Cart.items.map(i => ({ productId: i.productId, qty: i.qty, options: i.options, note: i.note })),
          shipping: { name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(), method: form.elements.method.value, address: isDelivery() ? f.address.value.trim() : '', city: isDelivery() ? f.city.value : '', reference: f.ref.value.trim(), payment: form.elements.payment.value, notes: f.notes.value.trim() }
        });
        Cart.clear();
        App.go('pedido-' + order.code);
      } catch (err) {
        UI.$('#co-err', el).textContent = err.message; UI.toast(err.message, 'err');
        btn.disabled = false; btn.textContent = 'Confirmar pedido';
        if (err.status === 409) setTimeout(() => App.go('carrito'), 1800);
      }
    });
  }
};

Pages.confirmation = {
  async render(code) {
    const { esc, money } = UI;
    const o = await API.get(`/api/orders/${encodeURIComponent(code)}/`);
    const pay = { 'pago-movil': 'Pago móvil', zelle: 'Zelle', efectivo: 'Efectivo', punto: 'Punto de venta' };
    return `<section class="page-top wrap pb-24">
      <div class="text-center max-w-2xl mx-auto">
        <svg id="ok" class="mx-auto" width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true"><circle cx="48" cy="48" r="44" stroke="#ffc21a" stroke-width="5"/><path d="M28 50l13 13 27-29" stroke="#ffc21a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <p class="eyebrow mt-6">Pedido confirmado</p>
        <h1 class="big-h mt-2">¡Gracias, ${esc(o.shipping.name.split(' ')[0])}!</h1>
        <p class="mt-4 text-mayo/70">Tu número de pedido es</p>
        <div class="mt-3 inline-flex items-center gap-3 panel px-6 py-4">
          <span class="price text-4xl md:text-6xl text-gold" id="code">${esc(o.code)}</span>
          <button class="icon-btn" id="copy" aria-label="Copiar número de pedido"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg></button>
        </div>
        <p class="mt-4"><span class="status st-${o.status}">${o.status[0].toUpperCase() + o.status.slice(1)}</span></p>
      </div>
      <div class="grid gap-6 md:grid-cols-2 mt-12 max-w-4xl mx-auto">
        <div class="panel p-6"><p class="font-display text-2xl uppercase mb-4">Productos</p>
          <ul class="grid gap-3">${o.items.map(i => `<li class="flex justify-between gap-4 text-sm"><span><b>${i.qty} × ${esc(i.name)}</b>${i.options ? `<span class="block text-mayo/55">${esc(i.options)}</span>` : ''}</span><span class="font-semibold">${money(i.unitPrice * i.qty)}</span></li>`).join('')}</ul>
          <div class="border-t border-line mt-4 pt-4 grid gap-1 text-sm"><div class="flex justify-between"><span>Subtotal</span><span>${money(o.subtotal)}</span></div><div class="flex justify-between"><span>Delivery</span><span>${o.delivery ? money(o.delivery) : 'Gratis'}</span></div><div class="flex justify-between text-lg font-bold mt-1"><span>Total</span><span class="text-gold">${money(o.total)}</span></div></div>
        </div>
        <div class="panel p-6 text-sm grid gap-2 content-start"><p class="font-display text-2xl uppercase mb-2">Entrega</p>
          <p><b>${o.shipping.method === 'retiro' ? 'Retiro en tienda' : 'Delivery'}</b></p>
          ${o.shipping.address ? `<p class="text-mayo/70">${esc(o.shipping.address)}, ${esc(o.shipping.city)}</p>` : ''}
          <p class="text-mayo/70">${esc(o.shipping.phone)} · ${esc(o.shipping.email)}</p>
          <p class="text-mayo/70">Pago: ${pay[o.shipping.payment] || esc(o.shipping.payment)}</p>
          <p class="text-mayo/50">${UI.date(o.createdAt)}</p>
        </div>
      </div>
      <div class="flex flex-wrap gap-3 justify-center mt-10"><a href="#tienda" class="btn magnetic">Seguir comprando</a>${UI.Session.user ? '<a href="#cuenta" class="btn btn-ghost">Ver mis pedidos</a>' : ''}</div>
    </section>`;
  },
  mount(el) {
    UI.$('#copy', el).addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(UI.$('#code', el).textContent); UI.toast('Número copiado'); } catch (e) { UI.toast('No se pudo copiar; selecciónalo a mano.', 'err'); }
    });
    if (UI.reduced()) return;
    const path = UI.$('#ok path', el), len = path.getTotalLength();
    gsap.fromTo('#ok circle', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: .6, ease: 'back.out(2)', delay: .5 });
    gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: .6, delay: .9, ease: 'power2.out' });
    gsap.from('#code', { scale: .6, opacity: 0, duration: .8, delay: 1, ease: 'elastic.out(1,.5)' });
  }
};
