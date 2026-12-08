// simubgto.com.mx · datos en vivo de la estación (sólo lectura pública, sin datos personales).
import { tipoUnidad, REDES } from './iconos.js';

const SB = 'https://mgvlvqhnnfhaytjkrtqj.supabase.co';
const LLAVE = 'sb_publishable_EQl_W3L0yqoH5_Xe7_2Xbw_t1OpbctH';   // llave pública (la misma que usa la app)
const ZONA = 'America/Mexico_City';
const $ = (id) => document.getElementById(id);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const real = (v) => typeof v === 'string' && v.trim() && !v.trim().startsWith('[');   // los campos sin llenar empiezan con «[»
const num = (n) => Number(n).toLocaleString('es-MX');
const punto = (t) => /[.!?]$/.test(String(t).trim()) ? String(t).trim() : `${String(t).trim()}.`;
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const hoy = new Date(new Date().toLocaleString('en-US', { timeZone: ZONA }));
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

async function rpc(fn, args = {}) {
  const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: LLAVE, 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`${fn}: ${r.status}`);
  return r.json();
}

// ---------------------------------------------------------------- encabezado y menú
const cab = $('cab'), nav = $('nav'), menuBtn = $('menu-btn');
let ultimoY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  cab.classList.toggle('con-borde', y > 8);
  cab.classList.toggle('sobre-foto', y < (document.getElementById('inicio')?.offsetHeight ?? 600) - 120);
  // se oculta al bajar y vuelve al subir (nunca con el menú abierto)
  if (!cajon?.classList.contains('abierto')) cab.classList.toggle('oculta', y > 240 && y > ultimoY);
  ultimoY = y;
}, { passive: true });
const cajon = $('menu-cajon'), fondo = $('menu-fondo');
function menu(abrir) {
  cajon.classList.toggle('abierto', abrir); fondo.classList.toggle('visible', abrir);
  cajon.setAttribute('aria-hidden', String(!abrir)); cajon.toggleAttribute('inert', !abrir);
  menuBtn.setAttribute('aria-expanded', String(abrir));
  if (abrir) cajon.querySelector('a')?.focus();
}
menuBtn.addEventListener('click', () => menu(!cajon.classList.contains('abierto')));
$('menu-cerrar').addEventListener('click', () => { menu(false); menuBtn.focus(); });
fondo.addEventListener('click', () => menu(false));
cajon.addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && cajon.classList.contains('abierto')) { menu(false); menuBtn.focus(); } });

// Barra de emergencia del celular: aparece cuando los botones de la portada salen de la vista
const barra = document.querySelector('.barra-emergencia'), accionesPortada = document.querySelector('.heroe-acciones');
if (barra && accionesPortada) new IntersectionObserver(([en]) => barra.classList.toggle('visible', !en.isIntersecting && en.boundingClientRect.top < 0)).observe(accionesPortada);

// Sección actual marcada en el menú
const obsSeccion = new IntersectionObserver((ents) => {
  ents.filter((en) => en.isIntersecting).forEach((en) => nav.querySelectorAll('a').forEach((a) => {
    if (a.getAttribute('href') === `#${en.target.id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }));
}, { rootMargin: '-45% 0px -50% 0px' });
nav.querySelectorAll('a').forEach((a) => { const s = document.querySelector(a.getAttribute('href')); if (s) obsSeccion.observe(s); });

// ---------------------------------------------------------------- prevención por temporada
const TEMAS = {
  incendios: { t: 'Incendios forestales', l: ['No quemes basura, pastizal ni hojarasca.', 'No tires colillas ni vidrios en el campo o a la orilla de la carretera.', 'Si ves humo en los cerros, repórtalo en la app con tu ubicación.'] },
  frio: { t: 'Frío y calentadores', l: ['Usa calentadores y braseros sólo con ventilación: el monóxido de carbono no huele y puede ser mortal.', 'No duermas con braseros o anafres encendidos.', 'Revisa las conexiones del calentador de gas.'] },
  enjambres: { t: 'Enjambres', l: ['No golpees, mojes ni roces el enjambre.', 'Aléjate y aleja a niños y mascotas.', 'Repórtalo en la app para que lo atendamos.'] },
  lluvias: { t: 'Lluvias', l: ['No cruces calles ni arroyos con corriente, aunque parezca poca agua.', 'Aléjate de cables caídos y no los toques.', 'Reporta árboles caídos, bardas dañadas y deslaves.'] },
  pirotecnia: { t: 'Pirotecnia', l: ['Lo más seguro es no usarla. Nunca en manos de niños.', 'Lejos de casas, cables, autos y pastizales; ten agua a la mano.', 'Ante una quemadura, enfría con agua corriente y busca atención médica.'] },
  veladoras: { t: 'Veladoras y altares', l: ['Coloca las veladoras en recipientes firmes, lejos de cortinas, papel picado y flores secas.', 'Apágalas antes de dormir o de salir de casa.'] },
  eventos: { t: 'Festivales y multitudes', l: ['Ubica las salidas y los puntos de reunión al llegar.', 'Acuerda con tu familia un punto de encuentro por si se separan.', 'Reporta cualquier riesgo al personal del evento.'] },
  navidad: { t: 'Luces navideñas', l: ['Revisa las series antes de conectarlas; desecha las que tengan cables pelados.', 'No sobrecargues contactos ni extensiones.', 'Desconéctalas al dormir o al salir; el árbol, lejos de fuentes de calor.'] },
  gas: { t: 'Si hueles gas', siempre: true, l: ['No enciendas ni apagues luces ni aparatos.', 'Abre puertas y ventanas.', 'Cierra la llave del tanque o del medidor si puedes hacerlo sin riesgo.', 'Sal y llama al 911 desde fuera.'] },
};
const POR_MES = [
  ['incendios', 'frio'], ['incendios', 'frio'], ['incendios', 'enjambres'], ['incendios', 'enjambres'], ['incendios', 'enjambres'], ['lluvias', 'incendios', 'enjambres'],
  ['lluvias'], ['lluvias'], ['lluvias', 'pirotecnia'], ['eventos', 'lluvias'], ['veladoras', 'frio'], ['pirotecnia', 'navidad', 'frio']];
const cal = $('cal'), consejos = $('consejos');
cal.innerHTML = MESES.map((m, i) => `<button role="tab" id="mes-${i}" aria-controls="consejos" aria-selected="false" tabindex="-1" data-mes="${i}"><abbr title="${MESES_L[i]}">${m}</abbr></button>`).join('');
function mostrarMes(i, animar = true) {
  cal.querySelectorAll('button').forEach((b) => { const si = +b.dataset.mes === i; b.setAttribute('aria-selected', String(si)); b.tabIndex = si ? 0 : -1; });
  consejos.setAttribute('aria-labelledby', `mes-${i}`);
  consejos.innerHTML = [...POR_MES[i], 'gas'].map((k) => { const t = TEMAS[k];
    return `<article class="consejo${t.siempre ? ' siempre' : ''}"><h3>${esc(t.t)}</h3><ul>${t.l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></article>`; }).join('');
  if (animar) { consejos.classList.remove('cambia'); void consejos.offsetWidth; consejos.classList.add('cambia'); }
}
cal.addEventListener('click', (e) => { const b = e.target.closest('button[data-mes]'); if (b) mostrarMes(+b.dataset.mes); });
cal.addEventListener('keydown', (e) => {
  const mov = { ArrowLeft: 11, ArrowRight: 1, Home: null, End: null }[e.key];
  if (mov === undefined) return;
  e.preventDefault();
  const i = +document.activeElement.dataset.mes;
  const n = e.key === 'Home' ? 0 : e.key === 'End' ? 11 : (i + mov) % 12;
  $(`mes-${n}`).focus(); mostrarMes(n);
});
mostrarMes(hoy.getMonth(), false);

// ---------------------------------------------------------------- cifras del año
// Los números cuentan hacia arriba una sola vez, cuando aparecen en pantalla.
function contar(el, fin) {
  if (sinMovimiento || !fin || document.hidden) { el.textContent = num(fin); return; }   // en pestaña oculta no corre la animación
  const t0 = performance.now(), dur = 900;
  const paso = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - (1 - p) ** 3;
    el.textContent = num(Math.round(fin * e)); if (p < 1) requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
}
function alVerse(el, fn) {
  const o = new IntersectionObserver((ents) => { if (ents.some((x) => x.isIntersecting)) { o.disconnect(); fn(); } }, { threshold: .35 });
  o.observe(el);
}
async function cifras() {
  let anio = hoy.getFullYear();
  let e = await rpc('sitio_estadisticas', { p_anio: anio });
  if (!e?.total && hoy.getMonth() === 0) { anio -= 1; e = await rpc('sitio_estadisticas', { p_anio: anio }); }   // en enero, el año anterior
  if (!e) return;
  $('t-anio').textContent = String(anio);
  const valores = { 't-total': e.total, 't-fuego': e.por_familia?.fuego ?? 0, 't-rescate': e.por_familia?.rescate ?? 0,
    't-prehospital': e.por_familia?.prehospital ?? 0, 'c-llegada': e.mediana_llegada_min };
  for (const [id, v] of Object.entries(valores)) { if (v == null) { $(id).textContent = '—'; continue; } $(id).textContent = '0'; $(id).dataset.fin = v; }
  alVerse($('t-total'), () => { for (const [id, v] of Object.entries(valores)) if (v != null) contar($(id), v); });

  const pm = e.por_mes ?? [], max = Math.max(1, ...pm), mesActual = anio === hoy.getFullYear() ? hoy.getMonth() : -1;
  const ol = $('t-barras');
  ol.innerHTML = pm.map((n, i) => `<li class="${i === mesActual ? 'ahora' : ''}"><i></i><b>${num(n)}</b><span>${MESES[i]}</span><span class="oculto">: ${num(n)} servicios en ${MESES_L[i]}</span></li>`).join('');
  ol.querySelectorAll('li').forEach((li, i) => { li.style.setProperty('--h', `${Math.max(1.5, (pm[i] / max) * 100)}%`); li.style.setProperty('--n', i); });
  alVerse(ol, () => ol.classList.add('vista'));
  const f = new Date(e.actualizado);
  $('t-pie').textContent = `Partes de servicio, sin datos personales ni falsas alarmas. Actualizado el ${f.toLocaleDateString('es-MX', { timeZone: ZONA, day: 'numeric', month: 'long' })}, ${f.toLocaleTimeString('es-MX', { timeZone: ZONA, hour: '2-digit', minute: '2-digit', hour12: false })} h.`;
}

// ---------------------------------------------------------------- unidades
const FOTOS_U = new Set(['A-07', 'CI-14', 'M-01', 'M-02', 'M-05', 'E-15', 'R-13', 'U-04', 'U-09', 'PR-12']);
async function unidades() {
  const us = await rpc('sitio_unidades');
  const l = $('lista-unidades');
  if (!Array.isArray(us) || !us.length) { l.innerHTML = '<li class="nota">El parque vehicular se publica en cuanto se registran las unidades.</li>'; return; }
  us.sort((a, b) => String(a.clave).localeCompare(String(b.clave), 'es', { numeric: true }));
  // primero las que tienen foto
  us.sort((a, b) => (FOTOS_U.has(b.clave) ? 1 : 0) - (FOTOS_U.has(a.clave) ? 1 : 0));
  l.innerHTML = us.map((u) => { const tipo = esc(u.tipo || tipoUnidad(u.clave).txt), cl = esc(u.clave);
    const foto = FOTOS_U.has(u.clave)
      ? `<img src="img/fotos/u-${cl}-800.jpg" alt="Unidad ${cl} de SIMUB" width="800" height="600" loading="lazy" decoding="async">`
      : `<span class="u-sin-foto" aria-hidden="true">${cl}</span>`;
    return `<li>${foto}<p><b>${cl}</b><span>${tipo}</span></p></li>`; }).join('');
}

// ---------------------------------------------------------------- redes (logotipos oficiales, en tinta)
function redes(est) {
  const url = Object.fromEntries(Object.entries(est.redes ?? {}).filter(([k, u]) => ['facebook', 'instagram', 'tiktok'].includes(k) && /^https:\/\//.test(String(u))));
  const wa = String(est.whatsapp ?? '').replace(/\D/g, ''), tel = String(est.telefono ?? '').replace(/\D/g, '');
  if (wa.length === 10) url.whatsapp = `https://wa.me/52${wa}`;
  if (tel.length === 10) url.tel = `tel:${tel}`;
  url.web = 'https://app.simubgto.com.mx/';
  const html = REDES.filter(([k]) => url[k]).map(([k, n, , svg]) => { const nom = k === 'web' ? 'App de reportes de SIMUB' : n;
    return `<a href="${esc(url[k])}"${k === 'tel' ? '' : ' target="_blank" rel="noopener"'} aria-label="${nom}" title="${nom}">${svg.replaceAll('#fff', 'currentColor')}</a>`; }).join('');
  for (const id of ['redes-contacto', 'redes-pie']) $(id).innerHTML = html;
}

// ---------------------------------------------------------------- textos de la estación
function nosotros(cfg) {
  const st = cfg.sitio ?? {}, est = cfg.estacion ?? {}, rev = cfg.revisiones ?? {};
  const hist = real(st.historia) ? st.historia : est.quienes_somos;
  if (real(hist)) $('historia').innerHTML = hist.split(/\n+/).filter((x) => x.trim()).map((x) => `<p>${esc(x.trim())}</p>`).join('');
  const ficha = [['Fundación', est.fundacion], ['Voluntarios', est.voluntarios ? `Más de ${Math.floor(est.voluntarios / 10) * 10}` : ''], ['Cobertura', est.zona], ['Guardia', est.horario]]
    .filter(([, v]) => real(String(v ?? '')));
  $('ficha').innerHTML = ficha.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  const mesa = String(st.mesa_directiva ?? '').split('\n').map((x) => x.split(':')).filter((x) => x.length > 1 && real(x[1].trim()));
  if (mesa.length) { $('mesa').innerHTML = mesa.map(([c, ...n]) => `<div><dt>${esc(c.trim())}</dt><dd>${esc(n.join(':').trim())}</dd></div>`).join(''); $('mesa-caja').hidden = false; }
  const rd = [['Días', rev.dias], ['Horario', rev.horario], ['Costo', rev.costo]].filter(([, v]) => real(String(v ?? '')));
  $('rev-datos').innerHTML = rd.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
  const m = /^\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$/.exec(String(st.coordenadas ?? ''));
  if (m) {
    const [la, lo] = [Number(m[1]), Number(m[2])], d = 0.004;
    $('mapa').hidden = false;
    $('mapa').innerHTML = `<iframe title="Ubicación de la estación de SIMUB" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=${lo - d}%2C${la - d / 1.6}%2C${lo + d}%2C${la + d / 1.6}&amp;layer=mapnik&amp;marker=${la}%2C${lo}"></iframe>
      <figcaption><a class="enlace-flecha" href="https://www.google.com/maps/dir/?api=1&amp;destination=${la},${lo}" target="_blank" rel="noopener">Cómo llegar</a></figcaption>`;
  }
  if (real(est.correo)) $('prensa-contacto').innerHTML = `<a href="mailto:${esc(est.correo)}">${esc(est.correo)}</a>`;
  redes(est);
}

async function info() {
  const i = await rpc('info_publica');
  const cfg = i?.config ?? {}, est = cfg.estacion ?? {}, don = cfg.donativos ?? {};
  nosotros(cfg);
  if (real(est.direccion)) $('direccion').innerHTML = `${esc(est.direccion)}<br><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(est.direccion)}" rel="noopener" target="_blank">Ver en el mapa</a>`;
  if (real(est.telefono)) $('telefono').innerHTML = `<a href="tel:${esc(est.telefono.replace(/\D/g, ''))}">${esc(real(est.telefono_texto) ? est.telefono_texto : est.telefono)}</a><br>Emergencias: <a class="t911" href="tel:911">911</a>`;
  if (real(est.horario)) $('horario').textContent = est.horario;
  const telEst = String(est.telefono ?? '').replace(/\D/g, '');
  if (telEst.length === 10) for (const id of ['tel-estacion', 'tel-estacion-2', 'tel-estacion-3']) $(id).href = `tel:${telEst}`;
  if (real(est.correo)) { $('correo').innerHTML = `<a href="mailto:${esc(est.correo)}">${esc(est.correo)}</a>`; $('correo-fila').hidden = false; }
  if (real(est.direccion)) $('entrega').textContent = `Puedes llevarlos a la estación: ${punto(est.direccion)}`;
  if (real(don.voluntariado)) document.querySelector('#apoya .apoyo:last-child p').textContent = `${punto(don.voluntariado)} Llena la solicitud y te contactamos.`;
  // donativos
  const clabe = real(don.clabe) ? don.clabe.replace(/\s/g, '') : '';
  if (clabe) {
    $('clabe').textContent = clabe.replace(/^(\d{3})(\d{3})(\d{11})(\d)$/, '$1 $2 $3 $4');
    const b = $('copiar-clabe'); b.hidden = false;
    b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(clabe); b.textContent = 'Copiada'; setTimeout(() => { b.textContent = 'Copiar CLABE'; }, 2400); } catch { /* sin portapapeles */ } });
  } else $('clabe').textContent = 'Consulta los datos en la app.';
  const filas = [['Titular', don.titular], ['Banco', don.banco], ['Concepto', don.concepto]].filter(([, v]) => real(v));
  $('banco').innerHTML = filas.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
  $('recibo').textContent = don.recibo_deducible ? 'Emitimos recibo deducible de impuestos.' : real(don.contacto_recibo) ? `Para avisar de tu donativo: ${don.contacto_recibo}` : '';
  // necesidades
  const ns = i?.necesidades ?? [];
  if (ns.length) $('necesidades').innerHTML = ns.map((n) => `<li><span>${esc(n.articulo)}${n.cantidad ? ` <span class="nota">(${esc(n.cantidad)})</span>` : ''}</span>${n.urgente ? '<em>Urgente</em>' : ''}</li>`).join('');
  // noticias
  const nt = [...(i?.noticias ?? [])].sort((a, b) => String(b.publicada_en).localeCompare(String(a.publicada_en))).slice(0, 3);
  if (nt.length) {
    $('lista-noticias').innerHTML = nt.map((n) => { const f = new Date(n.publicada_en);
      return `<li><time datetime="${esc(n.publicada_en)}">${f.toLocaleDateString('es-MX', { timeZone: ZONA, day: 'numeric', month: 'short', year: 'numeric' })}</time>
        <div><h3>${esc(n.titulo)}</h3><p>${esc(String(n.texto ?? '').slice(0, 220))}${String(n.texto ?? '').length > 220 ? '…' : ''}</p></div></li>`; }).join('');
    $('noticias').hidden = false;
  }
}

cifras().catch(() => { $('t-pie').textContent = 'Las cifras no están disponibles en este momento.'; });
info().catch(() => redes({}));
unidades().catch(() => { $('lista-unidades').innerHTML = '<li class="nota">Las unidades no están disponibles en este momento.</li>'; });
