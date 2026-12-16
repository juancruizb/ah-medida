/* Router por hash + transiciones entre páginas */
window.App = (function () {
  const { $, $$, reduced, Session, Cart } = UI;
  const view = $('#view');
  let cleanup = null, busy = false, first = true, pending = null;
  const state = { shop: { category: '', offer: false, min: '', max: '', search: '', ordering: '' }, returnTo: null };

  const routes = {
    inicio: Pages.home, tienda: Pages.shop, producto: Pages.product, carrito: Pages.cart, checkout: Pages.checkout,
    pedido: Pages.confirmation, login: Pages.login, registro: Pages.register, cuenta: Pages.account, admin: Pages.admin
  };
  const titles = { inicio: 'Llanero Burger', tienda: 'Tienda', producto: 'Producto', carrito: 'Carrito', checkout: 'Checkout', pedido: 'Pedido confirmado', login: 'Iniciar sesión', registro: 'Crear cuenta', cuenta: 'Mis pedidos', admin: 'Administración' };

  function parse() {
    const h = decodeURIComponent(location.hash.slice(1)) || 'inicio';
    const i = h.indexOf('-');
    let name = i > 0 ? h.slice(0, i) : h, param = i > 0 ? h.slice(i + 1) : '';
    if (!routes[name]) { name = 'inicio'; param = ''; }
    return { name, param };
  }
  const go = hash => { if (location.hash.slice(1) === hash) render(); else location.hash = hash; };

  async function render() {
    if (busy) { pending = true; return; }
    busy = true;
    let { name, param } = parse();
    if (name === 'cuenta' && !Session.user) { state.returnTo = name; busy = false; return go('login'); }
    if (name === 'admin' && !Session.isAdmin()) {
      state.returnTo = 'admin'; busy = false;
      if (Session.user) UI.toast('Esa sección es solo para administradores.', 'err');
      return go(Session.user ? 'inicio' : 'login');
    }
    const page = routes[name];
    const anim = !first && !reduced();
    let html;
    const load = (async () => { try { return await page.render(param, state); } catch (e) { return errorHTML(e); } })();
    if (anim) {
      await gsap.fromTo('#curtain', { y: '100%' }, { y: '0%', duration: .5, ease: 'power3.inOut' });
    }
    html = await load;
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    ScrollTrigger.getAll().forEach(t => t.kill());
    gsap.set(view, { clearProps: 'all' });
    view.innerHTML = html;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.title = (titles[name] === 'Llanero Burger' ? '' : titles[name] + ' · ') + 'Llanero Burger';
    setActive(name);
    try { cleanup = page.mount ? page.mount(view, param, state) || null : null; } catch (e) { console.error(e); }
    UI.bindInteractions(view);
    if (anim) {
      gsap.to('#curtain', { y: '-100%', duration: .55, ease: 'power3.inOut', delay: .05 });
      gsap.from(view.children, { y: 40, opacity: 0, duration: .6, delay: .2, ease: 'power3.out', clearProps: 'transform,opacity' });
    } else if (!first) {
      gsap.from(view, { opacity: 0, duration: .2 });
    }
    if (name !== 'inicio') $('#main').focus({ preventScroll: true });
    first = false; busy = false;
    ScrollTrigger.refresh();
    if (pending) { pending = false; render(); }
  }
  function errorHTML(e) {
    return `<section class="page-top wrap min-h-[60vh] grid place-items-center text-center"><div><p class="big-h text-gold">Ups</p><p class="mt-4 text-mayo/70">${UI.esc(e.message || 'Algo salió mal.')}</p><a href="#tienda" class="btn mt-8">Ir a la tienda</a></div></section>`;
  }
  function setActive(name) {
    $$('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === name || (name === 'tienda' && a.dataset.nav === 'tienda' && !state.shop.offer) || (name === 'tienda' && a.dataset.nav === 'ofertas' && state.shop.offer)));
  }

  function refreshHeader() {
    const n = Cart.count(), c = $('#cart-count');
    c.textContent = n; n ? c.removeAttribute('data-zero') : c.setAttribute('data-zero', '');
    const u = Session.user;
    $('#user-btn').href = u ? '#cuenta' : '#login';
    $('#user-btn').setAttribute('aria-label', u ? 'Mi cuenta' : 'Iniciar sesión');
    $('#user-label').textContent = u ? u.name.split(' ')[0] : 'Entrar';
    ['#nav-admin', '#mnav-admin'].forEach(s => $(s).classList.toggle('hidden', !(u && u.role === 'admin')));
  }

  // Eventos globales
  document.addEventListener('click', e => {
    const off = e.target.closest('[data-offer]');
    if (off) { state.shop = { ...state.shop, offer: true, category: '' }; if (parse().name === 'tienda') { e.preventDefault(); render(); } }
    else if (e.target.closest('a[href="#tienda"]')) { state.shop.offer = false; }
    const q = e.target.closest('[data-quick]');
    if (q) { e.preventDefault(); quickAdd(+q.dataset.quick); }
    if (e.target.closest('#mobile-nav a')) toggleMenu(false);
  });
  async function quickAdd(id) {
    try {
      const p = await API.get(`/api/products/${id}/`);
      Cart.add(UI.defaultLine(p), p.stock);
      UI.toast(`${p.name} agregado al carrito`); UI.bumpCart();
    } catch (err) { UI.toast(err.message, 'err'); }
  }
  function toggleMenu(open) {
    const m = $('#mobile-nav'), b = $('#menu-btn');
    m.hidden = !open; b.setAttribute('aria-expanded', open);
    if (open && !reduced()) gsap.from(m.children, { y: -10, opacity: 0, stagger: .04, duration: .3 });
  }
  $('#menu-btn').addEventListener('click', () => toggleMenu($('#mobile-nav').hidden));
  $('#reset-demo').addEventListener('click', async () => {
    if (!(await UI.confirmBox('Restablecer datos', 'Se borran productos, pedidos, cuentas nuevas y el carrito, y se cargan otra vez los datos de muestra.', 'Restablecer', true))) return;
    API.reset(); Cart.clear(); UI.Session.user = null; UI.ls.del('llb_user'); refreshHeader(); UI.toast('Datos de muestra restablecidos'); go('inicio');
  });
  const onScroll = () => $('#topbar').classList.toggle('solid', window.scrollY > 20);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  window.addEventListener('hashchange', render);
  window.addEventListener('storage', e => { if (e.key === 'llb_cart') { Cart.items = UI.ls.get('llb_cart', []); refreshHeader(); } });

  gsap.registerPlugin(ScrollTrigger);
  gsap.set('#curtain', { y: '100%' });
  // Verifica que la sesión guardada siga siendo válida
  if (Session.user) API.get('/api/auth/me/').then(u => { Session.user = u; UI.ls.set('llb_user', u); refreshHeader(); }).catch(() => { Session.user = null; UI.ls.del('llb_user'); refreshHeader(); });
  refreshHeader();
  render();

  return { go, render, refreshHeader, state };
})();
