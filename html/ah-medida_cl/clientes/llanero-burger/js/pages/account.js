/* Inicio de sesión, registro e historial de pedidos */
window.Pages = window.Pages || {};

const authShell = (title, sub, inner) => `
<section class="page-top pb-24 min-h-screen relative overflow-hidden">
  <img src="../../assets/img/plato-burger.webp" alt="" aria-hidden="true" class="auth-dish absolute -right-40 top-24 w-[560px] opacity-25 hidden md:block">
  <div class="wrap relative grid place-items-center">
    <div class="w-full max-w-md">
      <h1 class="big-h">${title}</h1><p class="mt-3 text-mayo/70">${sub}</p>
      <div class="panel p-6 md:p-8 mt-8">${inner}</div>
    </div>
  </div>
</section>`;

function afterLogin(state, user) {
  let to = state.returnTo || (user.role === 'admin' ? 'admin' : 'cuenta');
  if (to === 'admin' && user.role !== 'admin') to = 'cuenta';
  state.returnTo = null; App.go(to);
}
function spinAuthDish(el) {
  if (UI.reduced()) return;
  const d = UI.$('.auth-dish', el); if (d) gsap.to(d, { rotate: 360, duration: 60, repeat: -1, ease: 'none' });
}

Pages.login = {
  render() {
    const { field } = UI;
    return authShell('Entrar', 'Inicia sesión para ver tu historial de pedidos.', `
      <form id="lf" class="grid gap-4" novalidate>
        ${field('email', 'Correo', 'type="email" autocomplete="email"')}
        ${field('password', 'Contraseña', 'type="password" autocomplete="current-password"')}
        <p class="err" id="lerr" role="alert"></p>
        <button class="btn w-full">Iniciar sesión</button>
      </form>
      <div class="mt-6 border-t border-line pt-6">
        <p class="text-sm text-mayo/60 mb-3">Usuarios de prueba</p>
        <div class="grid sm:grid-cols-2 gap-2">
          <button class="chip justify-center" data-demo="cliente@orbita.test|cliente1234">Cliente</button>
          <button class="chip justify-center" data-demo="admin@orbita.test|admin1234">Admin</button>
        </div>
        <p class="text-xs text-mayo/45 mt-3">cliente@orbita.test / cliente1234 · admin@orbita.test / admin1234</p>
      </div>
      <p class="mt-6 text-sm text-center text-mayo/70">¿No tienes cuenta? <a href="#registro" class="text-gold font-semibold">Crea una</a></p>`);
  },
  mount(el, _, state) {
    if (UI.Session.user) { UI.toast('Ya iniciaste sesión.'); setTimeout(() => App.go('cuenta'), 0); return; }
    spinAuthDish(el);
    const form = UI.$('#lf', el);
    const rules = { email: [v => v ? '' : 'Escribe tu correo.'], password: [v => v ? '' : 'Escribe tu contraseña.'] };
    UI.liveValidate(form, rules);
    UI.$$('[data-demo]', el).forEach(b => b.addEventListener('click', () => { const [e, p] = b.dataset.demo.split('|'); form.email.value = e; form.password.value = p; form.requestSubmit(); }));
    form.addEventListener('submit', async ev => {
      ev.preventDefault(); UI.$('#lerr', el).textContent = '';
      if (!UI.validate(form, rules)) return;
      try {
        const r = await API.post('/api/auth/login/', { email: form.email.value, password: form.password.value });
        UI.Session.set(r.token, r.user); UI.toast(`Hola, ${r.user.name.split(' ')[0]}`); afterLogin(state, r.user);
      } catch (err) {
        UI.$('#lerr', el).textContent = err.message;
        if (!UI.reduced()) gsap.fromTo(form, { x: -10 }, { x: 0, duration: .5, ease: 'elastic.out(1,.3)' });
      }
    });
  }
};

Pages.register = {
  render() {
    const { field } = UI;
    return authShell('Crear cuenta', 'Guarda tus datos de entrega y sigue tus pedidos.', `
      <form id="rf" class="grid gap-4" novalidate>
        ${field('name', 'Nombre y apellido', 'autocomplete="name"')}
        ${field('email', 'Correo', 'type="email" autocomplete="email"')}
        ${field('phone', 'Teléfono (opcional)', 'type="tel" autocomplete="tel" placeholder="0414 1234567"')}
        ${field('password', 'Contraseña', 'type="password" autocomplete="new-password" placeholder="Mínimo 8 caracteres"')}
        ${field('password2', 'Repite la contraseña', 'type="password" autocomplete="new-password"')}
        <p class="err" id="rerr" role="alert"></p>
        <button class="btn w-full">Crear cuenta</button>
      </form>
      <p class="mt-6 text-sm text-center text-mayo/70">¿Ya tienes cuenta? <a href="#login" class="text-gold font-semibold">Inicia sesión</a></p>`);
  },
  mount(el, _, state) {
    spinAuthDish(el);
    const form = UI.$('#rf', el);
    const rules = {
      name: [v => v.length >= 3 ? '' : 'Escribe tu nombre completo.'],
      email: [v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Correo no válido.'],
      phone: [v => !v || /^(\+?58|0)?4(12|14|16|24|26|22)\d{7}$/.test(v.replace(/[\s()-]/g, '')) ? '' : 'Número no válido.'],
      password: [v => v.length >= 8 ? '' : 'Mínimo 8 caracteres.', v => /\d/.test(v) && /[a-zA-Z]/.test(v) ? '' : 'Usa letras y números.'],
      password2: [(v, f) => v === f.password.value ? '' : 'Las contraseñas no coinciden.']
    };
    UI.liveValidate(form, rules);
    form.addEventListener('submit', async ev => {
      ev.preventDefault(); UI.$('#rerr', el).textContent = '';
      if (!UI.validate(form, rules)) return;
      try {
        const f = form.elements;
        const r = await API.post('/api/auth/register/', { name: f.name.value, email: f.email.value, phone: f.phone.value, password: f.password.value });
        UI.Session.set(r.token, r.user); UI.toast('Cuenta creada. ¡Bienvenido!'); afterLogin(state, r.user);
      } catch (err) {
        UI.$('#rerr', el).textContent = err.message;
        if (err.fields) Object.entries(err.fields).forEach(([k, m]) => UI.setErr(form, k, m));
      }
    });
  }
};

Pages.account = {
  async render() {
    const { esc, money, Session } = UI;
    const u = Session.user;
    const orders = await API.get('/api/orders/mine/');
    const steps = ['pendiente', 'enviado', 'entregado'];
    return `<section class="page-top wrap pb-24">
      <div class="flex flex-wrap items-end justify-between gap-6">
        <div><p class="eyebrow">Mi cuenta</p><h1 class="big-h mt-2">Hola, ${esc(u.name.split(' ')[0])}</h1><p class="text-mayo/60 mt-2">${esc(u.email)}${u.role === 'admin' ? ' · Administrador' : ''}</p></div>
        <div class="flex gap-2 flex-wrap">${u.role === 'admin' ? '<a href="#admin" class="btn btn-sm">Panel admin</a>' : ''}<button id="logout" class="btn btn-ghost btn-sm">Cerrar sesión</button></div>
      </div>
      <h2 class="font-display text-4xl uppercase mt-14 mb-6">Historial de pedidos</h2>
      ${orders.length ? `<div class="grid gap-4">${orders.map(o => `
        <details class="panel p-5 group order">
          <summary class="flex flex-wrap items-center gap-x-6 gap-y-2 cursor-pointer list-none min-h-[44px]">
            <span class="price text-2xl text-gold">${esc(o.code)}</span>
            <span class="text-sm text-mayo/60">${UI.date(o.createdAt)}</span>
            <span class="status st-${o.status}">${o.status[0].toUpperCase() + o.status.slice(1)}</span>
            <span class="ml-auto font-bold">${money(o.total)}</span>
            <span class="transition-transform group-open:rotate-180" aria-hidden="true">⌄</span>
          </summary>
          <div class="mt-5 grid gap-6 md:grid-cols-2">
            <ul class="grid gap-2 text-sm">${o.items.map(i => `<li class="flex justify-between gap-4"><span><b>${i.qty} × ${esc(i.name)}</b>${i.options ? `<span class="block text-mayo/55">${esc(i.options)}</span>` : ''}</span><span>${money(i.unitPrice * i.qty)}</span></li>`).join('')}</ul>
            <div>
              <ol class="flex gap-2 text-xs font-semibold">${steps.map((s, i) => `<li class="flex-1"><span class="block h-1.5 rounded-full ${i <= steps.indexOf(o.status) ? 'bg-gold' : 'bg-line'}"></span><span class="block mt-2 ${i <= steps.indexOf(o.status) ? '' : 'text-mayo/40'}">${s[0].toUpperCase() + s.slice(1)}</span></li>`).join('')}</ol>
              <p class="text-sm text-mayo/60 mt-4">${o.shipping.method === 'retiro' ? 'Retiro en tienda' : 'Delivery a ' + esc(o.shipping.address)}</p>
            </div>
          </div>
        </details>`).join('')}</div>`
        : `<div class="panel p-10 text-center"><p class="font-display text-4xl uppercase">Aún no hay pedidos</p><p class="text-mayo/60 mt-2">Cuando compres algo, aparecerá aquí.</p><a href="#tienda" class="btn mt-6">Ir a la tienda</a></div>`}
    </section>`;
  },
  mount(el) {
    UI.$('#logout', el).addEventListener('click', async () => { await UI.Session.logout(); UI.toast('Sesión cerrada'); App.go('inicio'); });
    if (!UI.reduced()) gsap.from(UI.$$('.order', el), { y: 30, opacity: 0, stagger: .07, duration: .5, delay: .3, ease: 'power3.out', clearProps: 'all' });
  }
};
