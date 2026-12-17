/* Utilidades de interfaz, carrito y sesión */
window.UI = (function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => Number(n).toFixed(2) + ' $';
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const date = iso => new Date(iso).toLocaleString('es-VE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  function toast(msg, type = 'ok') {
    const t = document.createElement('div');
    t.className = 'toast' + (type === 'err' ? ' err-t' : '');
    t.innerHTML = `<span aria-hidden="true">${type === 'err' ? '!' : '✓'}</span><span>${esc(msg)}</span>`;
    $('#toasts').appendChild(t);
    if (window.gsap && !reduced()) gsap.from(t, { y: 30, opacity: 0, duration: .4, ease: 'back.out(1.6)' });
    setTimeout(() => { if (window.gsap && !reduced()) gsap.to(t, { y: 20, opacity: 0, duration: .3, onComplete: () => t.remove() }); else t.remove(); }, 3200);
  }

  function modal(html, { onMount } = {}) {
    const root = $('#modal-root');
    const wrap = document.createElement('div');
    wrap.className = 'modal-wrap'; wrap.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
    root.appendChild(wrap);
    const prev = document.activeElement;
    const close = () => { document.removeEventListener('keydown', onKey); const done = () => { wrap.remove(); prev && prev.focus && prev.focus(); }; if (reduced()) done(); else gsap.to(wrap, { opacity: 0, duration: .2, onComplete: done }); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    wrap.addEventListener('click', e => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
    if (!reduced()) { gsap.from(wrap, { opacity: 0, duration: .2 }); gsap.from(wrap.firstChild, { y: 30, scale: .97, opacity: 0, duration: .35, ease: 'power3.out' }); }
    const f = wrap.querySelector('input,select,textarea,button'); f && f.focus();
    onMount && onMount(wrap.firstChild, close);
    return close;
  }
  function confirmBox(title, text, okLabel = 'Confirmar', danger) {
    return new Promise(res => {
      let answered = false;
      modal(`<h2 class="font-display text-3xl mb-2">${esc(title)}</h2><p class="text-mayo/70 mb-6">${esc(text)}</p>
        <div class="flex flex-wrap gap-3 justify-end"><button class="btn btn-ghost btn-sm" data-close>Cancelar</button><button class="btn btn-sm ${danger ? 'btn-danger' : ''}" data-ok>${esc(okLabel)}</button></div>`,
      { onMount(el, close) { el.querySelector('[data-ok]').onclick = () => { answered = true; res(true); close(); }; el.closest('.modal-wrap').addEventListener('click', e => { if (!answered && (e.target.closest('[data-close]') || e.target.classList.contains('modal-wrap'))) res(false); }); } });
    });
  }

  /* ---------- Sesión ---------- */
  const Session = {
    user: ls.get('llb_user', null),
    set(token, user) { API.setToken(token); this.user = user; ls.set('llb_user', user); App.refreshHeader(); },
    async logout() { try { await API.post('/api/auth/logout/'); } catch (e) {} API.setToken(null); this.user = null; ls.del('llb_user'); App.refreshHeader(); },
    isAdmin() { return this.user && this.user.role === 'admin'; }
  };

  /* ---------- Carrito (persistente) ---------- */
  const Cart = {
    items: ls.get('llb_cart', []),
    save() { ls.set('llb_cart', this.items); App.refreshHeader(); },
    count() { return this.items.reduce((s, i) => s + i.qty, 0); },
    subtotal() { return API.round(this.items.reduce((s, i) => s + i.unitPrice * i.qty, 0)); },
    qtyOf(pid, exceptKey) { return this.items.filter(i => i.productId === pid && i.key !== exceptKey).reduce((s, i) => s + i.qty, 0); },
    add(line, stock) {
      const used = this.qtyOf(line.productId);
      if (used + line.qty > stock) { const left = Math.max(stock - used, 0); throw new Error(left ? `Solo puedes agregar ${left} más de este producto.` : 'Ya tienes en el carrito todo el stock disponible.'); }
      const ex = this.items.find(i => i.key === line.key);
      if (ex) ex.qty += line.qty; else this.items.push(line);
      this.save();
    },
    setQty(key, qty, stock) {
      const it = this.items.find(i => i.key === key); if (!it) return;
      const max = stock - this.qtyOf(it.productId, key);
      if (qty > max) { it.qty = Math.max(max, 1); this.save(); throw new Error(`Solo hay ${stock} disponibles de ${it.name}.`); }
      it.qty = Math.max(1, qty); this.save();
    },
    remove(key) { this.items = this.items.filter(i => i.key !== key); this.save(); },
    clear() { this.items = []; this.save(); }
  };

  /* ---------- Componentes ---------- */
  function priceHTML(p, big) {
    if (p.price == null) return `<span class="font-semibold ${big ? 'text-2xl' : 'text-base'} text-mayo/60">No disponible</span>`; // sin precio por ahora
    const eff = API.effPrice(p);
    return `<span class="price ${big ? 'text-5xl md:text-6xl' : 'text-2xl'} text-gold">${money(eff)}</span>${eff < p.price ? `<span class="old">${money(p.price)}</span>` : ''}`;
  }
  function stockBadge(p) {
    if (p.stock <= 0) return '<span class="badge badge-out">No disponible</span>';
    if (p.stock <= 5) return `<span class="badge badge-low">Quedan ${p.stock}</span>`;
    return '';
  }
  function productCard(p, cats) {
    const cat = (cats || []).find(c => c.id === p.category);
    return `<article class="card group" data-tilt>
      <a href="#producto-${p.id}" class="block" aria-label="${esc(p.name)}">
        <div class="media"><img src="${esc(p.images[0])}" alt="${esc(p.name)}" loading="lazy"></div>
        <div class="absolute top-3 left-3 flex gap-2">${p.offerPrice != null ? '<span class="badge badge-offer">Oferta</span>' : ''}${stockBadge(p)}</div>
        <div class="p-5 pr-20">
          <p class="text-xs font-semibold text-mayo/50">${esc(cat ? cat.name : '')}</p>
          <h3 class="font-display text-2xl leading-tight mt-1 uppercase">${esc(p.name)}</h3>
          <div class="mt-2">${priceHTML(p)}</div>
        </div>
      </a>
      ${p.stock > 0 ? `<button class="add-fab" data-quick="${p.id}" aria-label="Agregar ${esc(p.name)} al carrito"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M12 5v14M5 12h14"/></svg></button>` : ''}
    </article>`;
  }

  // Línea de carrito con las opciones por defecto del producto
  function defaultLine(p, qty = 1) {
    const o = { size: p.sizes.length ? (p.sizes.find(s => s.delta === 0) || p.sizes[0]).id : null, combo: p.combos.length ? p.combos[0].id : null, refresco: p.refrescos && p.refrescos.length ? p.refrescos[0].id : null, extras: [], adicionales: [] };
    return buildLine(p, o, qty);
  }
  function buildLine(p, o, qty, note = '') {
    let unit = API.effPrice(p);
    const size = p.sizes.find(s => s.id === o.size); if (size) unit += size.delta;
    const combo = p.combos.find(c => c.id === o.combo); if (combo) unit += combo.delta;
    const ex = o.extras.map(id => p.extras.find(e => e.id === id)).filter(Boolean);
    const ad = o.adicionales.map(id => p.adicionales.find(a => a.id === id)).filter(Boolean);
    ex.forEach(e => unit += e.price); ad.forEach(a => unit += a.price);
    const ref = (p.refrescos || []).find(r => r.id === o.refresco); // incluido, no suma al precio
    const label = [size && size.label, combo && combo.label, ref && 'Refresco ' + ref.label, ...ex.map(e => e.label), ...ad.map(a => a.label)].filter(Boolean).join(' · ');
    return { key: p.id + '|' + JSON.stringify([o.size, o.combo, o.refresco || null, [...o.extras].sort(), [...o.adicionales].sort(), note]), productId: p.id, name: p.name, image: p.images[0], unitPrice: API.round(Math.max(unit, 0)), qty, options: o, label, note };
  }

  /* ---------- Microinteracciones ---------- */
  function bindInteractions(root) {
    if (reduced() || !fine()) return;
    $$('[data-tilt]', root).forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        gsap.to(el, { rotateY: x * 8, rotateX: -y * 8, y: -6, transformPerspective: 900, duration: .4, ease: 'power2.out' });
      });
      el.addEventListener('pointerleave', () => gsap.to(el, { rotateY: 0, rotateX: 0, y: 0, duration: .6, ease: 'elastic.out(1,.6)' }));
    });
    $$('.magnetic', root).forEach(el => {
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .3 }); });
      el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: .5, ease: 'elastic.out(1,.5)' }));
    });
  }
  function bumpCart() {
    if (reduced()) return;
    gsap.fromTo('#cart-btn', { scale: 1 }, { scale: 1.25, duration: .15, yoyo: true, repeat: 1, ease: 'power2.out' });
    gsap.fromTo('#cart-count', { rotate: -20 }, { rotate: 0, duration: .5, ease: 'elastic.out(1,.4)' });
  }

  // Validación de formularios: rules = { campo: [fn(valor, form) => mensaje|''] }
  function validate(form, rules) {
    let ok = true, first = null;
    for (const [name, fns] of Object.entries(rules)) {
      const el = form.elements[name]; if (!el) continue;
      const v = (el.value || '').trim();
      const msg = fns.map(fn => fn(v, form)).find(Boolean) || '';
      setErr(form, name, msg);
      if (msg) { ok = false; first = first || el; }
    }
    first && first.focus();
    return ok;
  }
  function setErr(form, name, msg) {
    const el = form.elements[name]; if (!el) return;
    if (el.classList) { el.classList.toggle('invalid', !!msg); el.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
    const e = form.querySelector(`[data-err="${name}"]`); if (e) e.textContent = msg || '';
  }
  function liveValidate(form, rules) {
    Object.keys(rules).forEach(n => { const el = form.elements[n]; if (!el) return; el.addEventListener('blur', () => { const v = el.value.trim(); setErr(form, n, rules[n].map(fn => fn(v, form)).find(Boolean) || ''); }); });
  }
  const field = (name, label, attrs = '', type = 'input') => `<div class="field"><label for="f-${name}">${label}</label>${type === 'textarea' ? `<textarea id="f-${name}" name="${name}" class="input" rows="3" ${attrs}></textarea>` : `<input id="f-${name}" name="${name}" class="input" ${attrs}>`}<p class="err" data-err="${name}"></p></div>`;

  return { $, $$, esc, money, reduced, fine, date, ls, toast, modal, confirmBox, Session, Cart, priceHTML, stockBadge, productCard, defaultLine, buildLine, bindInteractions, bumpCart, validate, setErr, liveValidate, field };
})();
