'use strict';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const mouse = matchMedia('(hover: hover) and (pointer: fine)');
const EMAIL = 'info@movewellphysio.com'; // aquí llegan las solicitudes

/* ---------- Cabecera y menús ---------- */
const header = $('.header'), nav = $('.nav'), burger = $('.burger');
const onScroll = () => header.classList.toggle('is-stuck', scrollY > 50);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const setNav = open => {
  nav.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
};
burger.addEventListener('click', () => setNav(!nav.classList.contains('is-open')));

const wide = matchMedia('(min-width: 1101px)');
const setDrop = (drop, open) => {
  drop.classList.toggle('is-open', open);
  $('button', drop).setAttribute('aria-expanded', open);
};
const drops = $$('.drop');
const closeDrops = except => drops.forEach(d => d !== except && setDrop(d, false));
drops.forEach(drop => {
  let byHover = false;
  $('button', drop).addEventListener('click', () => {
    if (byHover) return; // con ratón ya lo abrió el hover
    closeDrops(drop);
    setDrop(drop, !drop.classList.contains('is-open'));
  });
  drop.addEventListener('pointerenter', e => {
    if (e.pointerType !== 'mouse' || !wide.matches) return;
    byHover = true; closeDrops(drop); setDrop(drop, true);
  });
  drop.addEventListener('pointerleave', () => {
    if (byHover) { byHover = false; setDrop(drop, false); }
  });
  drop.addEventListener('focusout', e => {
    if (wide.matches && !drop.contains(e.relatedTarget)) setDrop(drop, false);
  });
});
document.addEventListener('click', e => {
  if (!e.target.closest('.drop')) closeDrops();
  if (e.target.closest('.nav a') || !e.target.closest('.header')) setNav(false);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const open = $('.drop.is-open');
  if (open && open.contains(document.activeElement)) $('button', open).focus();
  closeDrops(); setNav(false);
});

/* Marca en el menú la sección visible */
const links = $$('.nav > a');
const spy = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  const id = en.target.id === 'servicios' ? null : en.target.id || 'inicio';
  links.forEach(a => a.classList.toggle('is-active', a.hash === '#' + id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('.hero, #servicios, #nosotros, #opiniones, #contacto').forEach(s => spy.observe(s));

/* ---------- Apariciones y cifras ---------- */
const countUp = el => {
  const to = +el.dataset.count, suffix = el.dataset.suffix, t0 = performance.now();
  const tick = t => {
    const p = Math.min((t - t0) / 1100, 1);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const seen = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  en.target.classList.add('is-in');
  if (!calm.matches) $$('[data-count]', en.target).forEach(countUp);
  seen.unobserve(en.target);
}), { threshold: .15 });
$$('[data-reveal], [data-stagger]').forEach(el => seen.observe(el));

/* ---------- Animación firma: banda elástica con física de muelle ---------- */
const band = $('.band'), strap = $('path', band), bandSvg = $('svg', band);
let x = 200, y = 0, v = 0, pulled = false, raf = 0, last = 0;
const draw = () => {
  // la curva pasa por el puntero: el punto de control va al doble de distancia
  strap.setAttribute('d', `M4 20 Q${x.toFixed(1)} ${(20 + y * 2).toFixed(2)} 396 20`);
  strap.style.strokeWidth = (7 - Math.min(Math.abs(y) / 14, 3)).toFixed(2); // al estirarse se afina
};
const spring = now => {
  const dt = Math.min((now - last) / 1000, .032); last = now;
  for (let i = 0; i < 4; i++) { v += (-420 * y - 8.500 * v) * dt / 4; y += v * dt / 4; }
  x += (200 - x) * .12;
  if (Math.abs(y) < .08 && Math.abs(v) < 2) { y = v = 0; x = 200; raf = 0; draw(); return; }
  draw();
  raf = requestAnimationFrame(spring);
};
const release = () => {
  pulled = false;
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(spring); }
};
if (!calm.matches) {
  band.addEventListener('pointermove', e => {
    const r = bandSvg.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width * 400;
    if (px < 10 || px > 390) { if (pulled) release(); return; }
    const py = e.clientY - r.top - r.height / 2;
    if (!pulled && Math.abs(py) > 12) return; // solo se engancha al tocar la banda
    if (!pulled) { pulled = true; cancelAnimationFrame(raf); raf = 0; band.setPointerCapture?.(e.pointerId); }
    if (Math.abs(py) > 46) { band.releasePointerCapture?.(e.pointerId); release(); return; }
    x = px; y = py; v = 0; draw();
  });
  ['pointerleave', 'pointerup', 'pointercancel'].forEach(t => band.addEventListener(t, () => pulled && release()));
  setTimeout(() => { if (!pulled) { v = 330; release(); } }, 820); // vibra al terminar de desplegarse
}

/* ---------- Opiniones ---------- */
const track = $('.track');
$$('.round').forEach(btn => btn.addEventListener('click', () => {
  const dir = +btn.dataset.dir, items = $$('li', track);
  if (track.scrollWidth > track.clientWidth + 4) { // celular: deslizamiento nativo
    const step = items[1].offsetLeft - items[0].offsetLeft;
    const max = track.scrollWidth - track.clientWidth;
    let to = track.scrollLeft + dir * step;
    if (to > max + 8) to = 0; else if (to < -8) to = max;
    track.scrollTo({ left: to, behavior: calm.matches ? 'auto' : 'smooth' });
    return;
  }
  // escritorio: rota las tarjetas partiendo de donde estén, aunque sigan en movimiento
  const before = new Map(items.map(i => [i, i.getBoundingClientRect().left]));
  const moved = dir > 0 ? items[0] : items[items.length - 1];
  items.forEach(i => i.getAnimations().forEach(a => a.cancel()));
  dir > 0 ? track.append(moved) : track.prepend(moved);
  if (calm.matches) return;
  items.forEach(i => {
    if (i === moved) {
      i.animate([{ opacity: 0, transform: `translateX(${dir * 24}px) scale(.97)` }, { opacity: 1, transform: 'none' }],
        { duration: 380, easing: 'cubic-bezier(.23,1,.32,1)', delay: 60, fill: 'backwards' });
    } else {
      i.animate([{ transform: `translateX(${before.get(i) - i.getBoundingClientRect().left}px)` }, { transform: 'none' }],
        { duration: 380, easing: 'cubic-bezier(.645,.045,.355,1)' });
    }
  });
}));

/* ---------- Servicios: edita aquí los textos de la ventana ---------- */
const SERVICES = {
  espalda: { name: 'Espalda y cuello', icon: 'spine', text: 'Buscamos el origen de la molestia y lo tratamos con terapia manual y ejercicio, para que el alivio dure.', list: ['Lumbalgia y ciática', 'Tensión cervical', 'Rigidez por trabajo sedentario'] },
  deporte: { name: 'Lesiones deportivas', icon: 'run', text: 'Te acompañamos desde los primeros días de la lesión hasta que vuelves a entrenar con seguridad.', list: ['Esguinces y desgarros', 'Tendinopatías', 'Vuelta progresiva al deporte'] },
  cirugia: { name: 'Rehabilitación posquirúrgica', icon: 'rehab', text: 'Un plan por fases, coordinado con las indicaciones de tu cirujano, para recuperar fuerza y movimiento.', list: ['Cirugía de rodilla y cadera', 'Cirugía de hombro', 'Cuidado de la movilidad y la cicatriz'] },
  articular: { name: 'Dolor articular', icon: 'joint', text: 'Trabajamos la movilidad y la fuerza que protege tus articulaciones para que el día a día duela menos.', list: ['Artrosis', 'Dolor de rodilla, cadera u hombro', 'Rigidez y pérdida de movilidad'] },
  neuro: { name: 'Rehabilitación neurológica', icon: 'brain', text: 'Ejercicio guiado para mejorar equilibrio, marcha y autonomía, al ritmo de cada persona.', list: ['Secuelas de ictus', 'Enfermedad de Parkinson', 'Equilibrio y prevención de caídas'] },
  postura: { name: 'Corrección postural', icon: 'posture', text: 'Analizamos cómo te mueves y trabajas, y lo mejoramos con ejercicio y cambios sencillos.', list: ['Valoración postural', 'Ergonomía en el trabajo', 'Fortalecimiento de la espalda y el abdomen'] }
};
const icon = id => `<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`;
const bookDlg = $('#book'), servDlg = $('#services'), tabs = $('.tabs'), panel = $('.tab-body');
tabs.innerHTML = Object.entries(SERVICES).map(([k, s]) => `<button type="button" role="tab" id="tab-${k}" data-tab="${k}" aria-controls="tab-body">${icon(s.icon)}${s.name}</button>`).join('');

const showTab = key => {
  const s = SERVICES[key];
  $$('button', tabs).forEach(b => {
    const on = b.dataset.tab === key;
    b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    if (on) tabs.scrollTo({ left: b.offsetLeft - 16 });
  });
  panel.setAttribute('aria-labelledby', 'tab-' + key);
  panel.innerHTML = `<h2>${s.name}</h2><p>${s.text}</p><h3>Te ayudamos con</h3><ul>${s.list.map(i => `<li>${icon('check')}${i}</li>`).join('')}</ul><button class="btn btn-fill" type="button" data-book="${s.name}">Reservar cita ${icon('arrow')}</button>`;
};
tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showTab(b.dataset.tab); });
tabs.addEventListener('keydown', e => {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const all = $$('button', tabs), next = all[(all.indexOf(document.activeElement) + step + all.length) % all.length];
  showTab(next.dataset.tab); next.focus();
});

/* ---------- Ventanas ---------- */
document.addEventListener('click', e => {
  const serv = e.target.closest('[data-service]');
  if (serv) { e.preventDefault(); servDlg.showModal(); showTab(serv.dataset.service); return; }
  const book = e.target.closest('[data-book]');
  if (book) {
    if (servDlg.open) servDlg.close();
    $('#book-service').value = book.dataset.book || 'Primera valoración';
    bookDlg.showModal(); return;
  }
  if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
});
$$('dialog').forEach(d => d.addEventListener('pointerdown', e => { // clic fuera = cerrar
  const r = d.getBoundingClientRect();
  if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close();
}));

/* ---------- Formularios: abren el correo con el mensaje escrito ---------- */
const date = $('#book-date'), now = new Date();
date.min = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
date.addEventListener('input', () => {
  const day = date.value ? new Date(date.value + 'T12:00').getDay() : 1;
  date.setCustomValidity(day === 0 ? 'Los domingos cerramos. Elige otro día, por favor.' : '');
  const late = $('#book-slot').options[2]; // los sábados se cierra a las 14:00
  late.disabled = day === 6;
  if (late.disabled && late.selected) $('#book-slot').selectedIndex = 0;
});
$$('form[data-mail]').forEach(form => form.addEventListener('submit', e => {
  e.preventDefault();
  const body = [...new FormData(form)].map(([k, val]) => `${k}: ${val}`).join('\n');
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(form.dataset.mail)}&body=${encodeURIComponent(body)}`;
  $('.form-note', form).textContent = 'Hemos abierto tu correo: pulsa enviar para terminar. Si no se abre, llámanos al (555) 123-4567.';
}));
