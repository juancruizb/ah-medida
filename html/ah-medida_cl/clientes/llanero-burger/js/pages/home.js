/* Landing */
window.Pages = window.Pages || {};
Pages.home = {
  async render() {
    const { esc, money } = UI;
    const [featured, offers, cats] = await Promise.all([API.get('/api/products/?featured=1'), API.get('/api/products/?offer=1'), API.get('/api/categories/')]);
    const triple = featured.find(p => p.id === 16) || featured[0];
    const split = s => [...s].map(c => `<span class="ch">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
    const steps = [
      ['01', 'Elige el tamaño', 'Sencilla, doble o triple. En pollo, 6, 10 o 14 piezas. Tú decides cuánta hambre tienes.'],
      ['02', 'Arma el combo', 'Súmale papas y refresco, o cambia la bebida del combo familiar por la que prefieras.'],
      ['03', 'Escoge adicionales', 'Salsa de ajo, BBQ, tártara o el picante de la casa, sin costo.'],
      ['04', 'Ponle extras', 'Tocineta, huevo frito, queso, cebolla caramelizada o una carne más.']
    ];
    return `
<section class="hero" id="hero">
  <div class="hero-img" aria-hidden="true"><video id="hero-img" src="../../assets/media/llanero/pepito_navideno.mp4" poster="assets/img/pepito-navideno.jpg" muted playsinline preload="metadata"></video></div>
  <div class="wrap relative z-10 pb-10 md:pb-16 pt-28">
    <p class="eyebrow hero-fade">Desde 1993 · Pepitos, hamburguesas y combos</p>
    <h1 class="hero-title mt-3" aria-label="Llanero Burger">
      <span class="ln">${split('Llanero')}</span>
      <span class="ln"><span class="text-gold">${split('Burger')}</span></span>
    </h1>
    <p class="hero-fade script text-4xl md:text-5xl text-mayo mt-2">¡Pura mermelada!</p>
    <div class="mt-6 flex flex-col md:flex-row md:items-end gap-6 md:gap-12">
      <p class="hero-fade max-w-md text-lg text-mayo/80">Sabor llanero en cada mordida: pepitos gigantes bien cargados, hamburguesas y combos. Esta temporada llega el Pepito navideño. Eliges tamaño, combo, adicionales y extras, y lo preparamos al momento.</p>
      <div class="hero-fade flex flex-wrap gap-3">
        <a href="#producto-${triple.id}" class="btn magnetic">Pedir ${esc(triple.name)} <span class="arrow">→</span></a>
        <a href="#tienda" class="btn btn-ghost magnetic">Ver el menú</a>
      </div>
    </div>
    <div class="hero-fade mt-10 hidden md:flex"><span class="scroll-cue"><i></i>Desliza para armar la tuya</span></div>
  </div>
  <a href="#producto-${triple.id}" class="price-tag z-10 right-[6vw] top-[22vh] md:right-[12vw] md:top-[24vh]" id="hero-tag" aria-label="${esc(triple.name)} a ${money(UI.esc(API.effPrice(triple)))}">
    <span><span class="script text-2xl md:text-3xl block">${esc(triple.name)}</span><span class="price text-3xl md:text-5xl">${money(API.effPrice(triple))}</span></span>
  </a>
</section>

<div class="marquee" aria-hidden="true"><div class="marquee-track">
  ${Array(2).fill(['Pura mermelada', 'Pepito navideño', 'Pepitos gigantes', 'Hamburguesas', 'Combos para compartir', 'Desde 1993']).map(a => `<span>${a.join('</span><span>')}</span>`).join('')}
</div></div>

<section class="spin-sec" id="spin">
  <div class="spin-stage">
    <div class="wrap spin-head">
      <p class="eyebrow">A tu medida</p>
      <h2 class="big-h mt-2">Arma la tuya</h2>
    </div>
    <div class="spin-dish" id="dish">
      <div class="spin-ring"></div>
      <img src="../../assets/img/plato-burger.webp" alt="La Triple vista de cerca" id="dish-a">
      <img src="../../assets/img/plato.webp" alt="Bandeja de pollo frito con papas" id="dish-b" class="absolute inset-0" style="opacity:0">
    </div>
    ${steps.map(([n, t, d], i) => `<div class="spin-step" data-step="${i}"><p class="num">${n}</p><h3 class="font-display text-4xl md:text-5xl uppercase mt-2">${t}</h3><p class="mt-3 text-mayo/75 text-lg">${d}</p></div>`).join('')}
    <div class="spin-progress" aria-hidden="true">${steps.map(() => '<b><i></i></b>').join('')}</div>
  </div>
</section>

<section class="hgal py-20 md:py-0" id="gal">
  <div class="hgal-pin md:min-h-screen flex flex-col justify-center gap-10 md:py-24">
    <div class="wrap flex flex-wrap items-end justify-between gap-6">
      <div><p class="eyebrow">La colección</p><h2 class="big-h mt-2">Lo más pedido</h2></div>
      <div class="flex gap-2 hgal-ctrl">
        <button class="icon-btn" data-g="-1" aria-label="Anterior">←</button><button class="icon-btn" data-g="1" aria-label="Siguiente">→</button>
      </div>
    </div>
    <div class="hgal-track" id="track">
      ${featured.map(p => `<a href="#producto-${p.id}" class="hgal-card">
        <img src="${esc(p.images[0])}" alt="${esc(p.name)}" loading="lazy">
        ${p.offerPrice != null ? '<span class="badge badge-offer absolute top-4 left-4">Oferta</span>' : ''}
        <div class="cap"><p class="text-sm text-mayo/70">${esc((cats.find(c => c.id === p.category) || {}).name || '')}</p><h3 class="font-display text-3xl uppercase leading-none mt-1">${esc(p.name)}</h3><p class="price text-gold text-2xl mt-2">${money(API.effPrice(p))}</p></div>
      </a>`).join('')}
      <a href="#tienda" class="hgal-card grid place-items-center bg-gold text-ink text-center p-8"><span><span class="big-h block">Todo el menú</span><span class="font-bold mt-4 inline-block">Ver la tienda →</span></span></a>
    </div>
  </div>
</section>

<section class="py-24 md:py-32">
  <div class="wrap">
    <div class="flex flex-wrap items-end justify-between gap-6 mb-10">
      <div><p class="eyebrow">Ofertas de la semana</p><h2 class="big-h mt-2 reveal-h">Precio de amigo</h2></div>
      <a href="#tienda" data-offer="1" class="btn btn-ghost">Todas las ofertas <span class="arrow">→</span></a>
    </div>
    <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" id="offer-grid">${offers.slice(0, 4).map(p => UI.productCard(p, cats)).join('')}</div>
  </div>
</section>

<section class="py-20 md:py-28 border-t border-line">
  <div class="wrap grid gap-10 md:grid-cols-3">
    ${[['Elige', 'Busca en el menú por categoría, precio u oferta.'], ['Personaliza', 'Tamaño, combo, adicionales y extras, con el precio al día.'], ['Recibe', 'Delivery en Caracas por 2 $ o retiro gratis en tienda.']].map(([t, d], i) => `
      <div class="how"><p class="font-display text-[120px] leading-none text-smoke">${i + 1}</p><h3 class="font-display text-4xl uppercase -mt-10 relative">${t}</h3><p class="mt-3 text-mayo/70 max-w-xs">${d}</p></div>`).join('')}
  </div>
</section>

<section class="bg-gold text-ink overflow-hidden">
  <div class="wrap py-20 md:py-28 flex flex-col md:flex-row md:items-center justify-between gap-8">
    <h2 class="font-display uppercase leading-[.85] text-[clamp(64px,14vw,200px)] cta-big">¿Hambre?</h2>
    <div class="max-w-sm">
      <p class="text-lg font-semibold">Tu pedido queda listo en minutos y puedes seguir su estado desde tu cuenta.</p>
      <a href="#tienda" class="btn btn-dark mt-6 magnetic">Pedir ahora <span class="arrow">→</span></a>
    </div>
  </div>
</section>`;
  },

  mount(el) {
    const mm = gsap.matchMedia();
    const steps = UI.$$('.spin-step', el), bars = UI.$$('.spin-progress i', el);
    const track = UI.$('#track', el), gal = UI.$('#gal', el);

    // Controles de la galería: desplazan de verdad en modo nativo, o la página en modo pin
    UI.$$('[data-g]', el).forEach(b => b.addEventListener('click', () => {
      const dir = +b.dataset.g, w = track.firstElementChild.getBoundingClientRect().width + 24;
      if (gal.classList.contains('native')) track.scrollBy({ left: dir * w, behavior: UI.reduced() ? 'auto' : 'smooth' });
      else { const st = ScrollTrigger.getById('hgal'); if (st) { const max = track.scrollWidth - innerWidth; const per = (st.end - st.start) / max; window.scrollTo({ top: window.scrollY + dir * w * per, behavior: 'smooth' }); } }
    }));
    track.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') UI.$(`[data-g="${e.key === 'ArrowRight' ? 1 : -1}"]`, el).click(); });

    // Videos del inicio: sin sonido, alternando pepito navideño → parrillera → pepito navideño…
    // Con "reducir movimiento" queda la foto de portada
    const heroVideos = ['../../assets/media/llanero/pepito_navideno.mp4', '../../assets/media/llanero/parrillera.mp4'];
    let heroIdx = 0;
    const video = UI.$('#hero-img', el);
    video.muted = true; // el atributo no siempre basta cuando el HTML se inserta por JS
    video.addEventListener('ended', () => {
      heroIdx = (heroIdx + 1) % heroVideos.length;
      video.src = heroVideos[heroIdx];
      video.play().catch(() => {});
    });
    if (!UI.reduced()) video.play().catch(() => {}); // si el navegador lo bloquea, queda la portada

    mm.add({ motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)', desk: '(min-width: 768px)' }, ctx => {
      const { motion, desk } = ctx.conditions;
      if (!motion) {
        el.querySelector('#spin').classList.add('static');
        gal.classList.add('native');
        return;
      }
      el.querySelector('#spin').classList.remove('static');
      gal.classList.remove('native');

      // 1) Entrada del hero
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.from('#hero-img', { scale: 1.25, opacity: 0, filter: 'blur(14px)', duration: 1.6 })
        .from('.hero-title .ch', { yPercent: 115, rotate: 8, duration: 1, stagger: .035 }, .2)
        .from('.hero-fade', { y: 30, opacity: 0, duration: .8, stagger: .12 }, .8)
        .from('#hero-tag', { scale: 0, rotate: -120, duration: 1.1, ease: 'elastic.out(1,.55)' }, 1)
        .from('#topbar', { yPercent: -100, opacity: 0, duration: .8 }, .4);
      gsap.to('#hero-tag', { y: -14, rotate: 6, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2 });

      // Parallax del hero al hacer scroll
      gsap.to('#hero-img', { yPercent: 18, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero-title', { yPercent: -30, opacity: .2, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });

      // 2) Sección fija: el plato gira 360° y cambia de posición
      const pos = desk
        ? [{ x: '22vw', y: '6vh', scale: 1 }, { x: '-22vw', y: '4vh', scale: .9 }, { x: '22vw', y: '-2vh', scale: 1.05 }, { x: '-20vw', y: '6vh', scale: .95 }]
        : [{ x: 0, y: '-8vh', scale: .8 }, { x: '-10vw', y: '-10vh', scale: .72 }, { x: '10vw', y: '-8vh', scale: .8 }, { x: 0, y: '-10vh', scale: .75 }];
      const textPos = desk
        ? [{ left: '6vw', top: '42%' }, { left: '58vw', top: '40%' }, { left: '6vw', top: '44%' }, { left: '58vw', top: '40%' }]
        : Array(4).fill({ left: '6vw', top: '62%' });
      steps.forEach((s, i) => gsap.set(s, { ...textPos[i], opacity: 0, y: 40 }));
      gsap.set('#dish', { ...pos[0], rotate: -30, scale: .4, opacity: 0 });
      const spin = gsap.timeline({ scrollTrigger: { trigger: '#spin', start: 'top top', end: '+=' + (desk ? 3200 : 2600), pin: '.spin-stage', scrub: 1, anticipatePin: 1 } });
      spin.to('#dish', { ...pos[0], rotate: 0, opacity: 1, duration: 1, ease: 'power2.out' })
          .to(steps[0], { opacity: 1, y: 0, duration: .5 }, '<.4')
          .to(bars[0], { scaleX: 1, duration: 1 }, '<');
      for (let i = 1; i < 4; i++) {
        spin.to(steps[i - 1], { opacity: 0, y: -40, duration: .4 }, '+=.5')
            .to('#dish', { ...pos[i], rotate: i * 90 + (i === 3 ? 90 : 0) + 'deg', duration: 1.4, ease: 'power2.inOut' }, '<')
            .to(steps[i], { opacity: 1, y: 0, duration: .5 }, '-=.5')
            .to(bars[i], { scaleX: 1, duration: 1 }, '<');
        if (i === 2) spin.to('#dish-b', { opacity: 1, duration: .8 }, '<-1');
      }
      spin.to('#dish', { rotate: '+=0', duration: .5 }); // pausa al final (giro total 360°)
      spin.to('.spin-head', { opacity: .15, duration: 1 }, 0);

      // 3) Galería horizontal
      const dist = () => Math.max(track.scrollWidth - innerWidth, 0);
      gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { id: 'hgal', trigger: gal, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
      gsap.utils.toArray('.hgal-card img', el).forEach(img => gsap.fromTo(img, { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: gal, start: 'top top', end: () => '+=' + dist(), scrub: true } }));

      // 4) Revelados al hacer scroll
      ScrollTrigger.batch(el.querySelectorAll('#offer-grid .card, .how'), { start: 'top 88%', once: true, onEnter: b => gsap.from(b, { y: 60, opacity: 0, rotate: 2, duration: .9, stagger: .1, ease: 'power3.out' }) });
      gsap.from('.reveal-h', { yPercent: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.reveal-h', start: 'top 85%' } });
      gsap.from('.cta-big', { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.cta-big', start: 'top bottom', end: 'bottom 40%', scrub: true } });
    });
    return () => mm.revert();
  }
};
