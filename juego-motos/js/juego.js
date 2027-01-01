import * as T from 'three';
import { NOMBRE, CIRCUITOS, MOTOS } from './config.js';
import { crearCircuito, crearMoto, piloto } from './sim.js';
import * as online from './online.js';
import { crearMundo, crearModelo, crearPolvo, SOL } from './escena.js';
import { crearPanel, marchaDe, vueltas, ajustarPanel } from './panel.js';
import { crearCine } from './cine.js';

const $ = (id) => document.getElementById(id);
const PASO = 1 / 120, tactil = matchMedia('(pointer: coarse)').matches;
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem('rasante:' + k)) ?? d; } catch { return d; } };
const guardar = (k, v) => { try { localStorage.setItem('rasante:' + k, JSON.stringify(v)); } catch { /* sin almacenamiento: se juega igual */ } };
const reloj = (t) => { const ms = Math.round(t * 1000); return `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`; };
const signo = (d) => (d < 0 ? '−' : '+') + Math.abs(d).toFixed(3);

const render = new T.WebGLRenderer({ canvas: $('lienzo'), antialias: true, powerPreference: 'high-performance' });
render.shadowMap.enabled = true; render.shadowMap.type = T.PCFShadowMap; render.toneMapping = T.ACESFilmicToneMapping; render.toneMappingExposure = 0.95;
const escena = new T.Scene(), camara = new T.PerspectiveCamera(60, 1, 0.1, 1500);
const cielo = new T.HemisphereLight('#fff', '#888', 0.95), sol = new T.DirectionalLight('#fff', 3);
sol.castShadow = true; sol.shadow.mapSize.setScalar(tactil ? 1024 : 2048); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.04;
Object.assign(sol.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, far: 220 });
escena.add(cielo, sol, sol.target);
const polvo = crearPolvo(escena);
const cine = crearCine(render); let modelo, sombra, mod = MOTOS.find((m) => m.id === leer('moto', '')) ?? MOTOS[0];

let c, moto, mundo, fase = 'menu', previa = 'carrera', t = 0, cuenta = 0, traza = [], parciales = [], record = null, elegido = 0, acum = 0, avisoT = 0, orbita = 0, sonido = leer('sonido', true);
const mirada = new T.Vector3(), pmrem = new T.PMREMGenerator(render), panel = crearPanel($('panel'));
let ambiente;

const tirar = (g) => g?.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material ?? []].flat()) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose(); } });
function montar(tipo, fantasma) { const g = crearModelo(tipo, fantasma); g.tipo = tipo; escena.add(g); return g; }
function ponerMoto(m) {
  mod = m; guardar('moto', m.id); ajustarPanel(m); if (modelo) { escena.remove(modelo); tirar(modelo); } modelo = montar(m.id, false);
  if (c) { const a = moto.avance; moto = crearMoto(c, m); moto.colocar(a); dibujarMenu(); }
}
// El fantasma corre con la moto con la que se hizo el récord.
function ponerFantasma() { const tipo = record?.moto ?? 'scooter'; if (sombra?.tipo !== tipo) { if (sombra) { escena.remove(sombra); tirar(sombra); } sombra = montar(tipo, true); } sombra.visible = !!record; }

function cargar(i) {
  elegido = i;
  if (mundo) { escena.remove(mundo); tirar(mundo); }
  const d = CIRCUITOS[i];
  c = crearCircuito(d); moto = crearMoto(c, mod); mundo = crearMundo(c, tactil);
  const e = new T.Scene(), suelo = new T.Mesh(new T.CircleGeometry(900, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: new T.Color(d.hierba[0]).multiplyScalar(0.5) })); suelo.position.y = -20; e.add(mundo.cielo, suelo);
  ambiente?.dispose(); ambiente = pmrem.fromScene(e, 0, 0.1, 1500); escena.environment = ambiente.texture; escena.environmentIntensity = 0.55; mundo.add(mundo.cielo); escena.add(mundo);
  escena.fog = new T.Fog(d.niebla, d.lluvia ? 45 : 130, d.lluvia ? 480 : 900); sol.color.set(d.sol); sol.intensity = d.luz; cielo.color.set(d.cielo[1]).lerp(new T.Color('#fff1dc'), 0.6); cielo.groundColor.set(d.hierba[1]); polvo.color(d.lluvia ? '#dfe8ec' : d.pista === 'tierra' ? '#b08a62' : '#c9c2b4');
  document.documentElement.style.setProperty('--acento', d.acento);
  record = leer('record:' + d.id, null);
  moto.colocar(20); dibujarMenu(); dibujarMapa();
}

function dibujarMenu() {
  $('circuitos').replaceChildren(...CIRCUITOS.map((d, i) => {
    const b = document.createElement('button'), n = document.createElement('b'), f = document.createElement('span'), r = leer('record:' + d.id, null);
    n.textContent = d.nombre; f.textContent = r ? `${d.firme}, ${reloj(r.t)}` : `${d.firme}, sin tiempo`;
    b.append(n, f); b.setAttribute('aria-pressed', i === elegido); b.onclick = () => { if (i !== elegido) cargar(i); }; return b;
  }));
  $('motos').replaceChildren(...MOTOS.map((m) => { const b = document.createElement('button'), n = document.createElement('b'), k = document.createElement('span'); n.textContent = m.nombre; k.textContent = m.clase; b.append(n, k); b.setAttribute('aria-pressed', m === mod); b.onclick = () => { if (m !== mod) { ponerMoto(m); $('motos').children[MOTOS.indexOf(m)].focus(); } }; return b; }));
  const de = (k, a) => (mod[k] - a) / (Math.max(...MOTOS.map((m) => m[k])) - a); $('ficha').replaceChildren(...[['Velocidad', de('punta', 25)], ['Aceleración', de('tira', 8)], ['Curvas', de('agarre', 0.8)], ['Tierra', de('tierra', 0.7)]].map(([t, v]) => { const l = document.createElement('div'), a = document.createElement('span'), i = document.createElement('i'); a.textContent = t; i.style.setProperty('--v', v); l.append(a, i); return l; }));
  $('lemaMoto').textContent = mod.lema; $('lema').textContent = CIRCUITOS[elegido].lema; $('son').textContent = sonido ? 'Sonido: sí' : 'Sonido: no';
}

let aMapa, fondoMapa;
function dibujarMapa() {
  const k = $('mapa'), g = k.getContext('2d', { willReadFrequently: true }), xs = c.p.map((p) => p.x), zs = c.p.map((p) => p.z), x0 = Math.min(...xs), z0 = Math.min(...zs);
  const e = Math.min((k.width - 32) / (Math.max(...xs) - x0), (k.height - 32) / (Math.max(...zs) - z0));
  aMapa = (x, z) => [16 + (x - x0) * e, 16 + (z - z0) * e];
  g.clearRect(0, 0, k.width, k.height); g.beginPath(); c.p.forEach((p) => g.lineTo(...aMapa(p.x, p.z))); g.closePath(); g.lineJoin = 'round';
  g.lineWidth = 13; g.strokeStyle = '#14201fcc'; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#fff4dc'; g.stroke();
  fondoMapa = g.getImageData(0, 0, k.width, k.height);
}
function puntosMapa() {
  const g = $('mapa').getContext('2d'); g.putImageData(fondoMapa, 0, 0);
  const punto = (x, z, r, col) => { g.beginPath(); g.arc(...aMapa(x, z), r, 0, 7); g.fillStyle = col; g.fill(); };
  if (sombra?.visible) punto(sombra.position.x, sombra.position.z, 7, '#9fb5b3');
  punto(moto.x, moto.z, 10, '#ff5a3c');
}

const aviso = (txt, clase = '', s = 1.3) => { $('aviso').textContent = txt; $('aviso').className = clase; avisoT = s; };
function pantalla(f) {
  fase = f; document.body.dataset.fase = f;
  const foco = { menu: 'correr', pausa: 'seguir', fin: 'otra', tabla: 'cerrar' }[f]; if (foco) $(foco).focus({ preventScroll: true }); else document.activeElement?.blur();
}

function empezar() {
  encender(); moto.colocar(0); t = 0; cuenta = 3; traza = []; parciales = []; acum = 0; teclas.clear();
  record = leer('record:' + c.def.id, null); ponerFantasma(); mundo.ventas.forEach((v) => v.recoge()); moto.tirados.clear(); moto.tira.length = 0; $('delta').textContent = ''; aviso('3', 'grande', 1); pitido(440);
  pantalla('salida'); ponerCamara(1);
}
function terminar(tiempo) {
  const antes = record?.t, mejor = !record || tiempo < antes;
  if (mejor) { record = { t: tiempo, parciales, traza, moto: mod.id }; guardar('record:' + c.def.id, record); }
  $('tiempoFin').textContent = reloj(tiempo); $('tituloFin').textContent = mejor ? 'Nuevo récord' : 'Vuelta completada';
  $('detalleFin').textContent = antes === undefined ? 'Tu primer tiempo en este circuito. Ahora corre contra tu fantasma.' : mejor ? `Has bajado ${(antes - tiempo).toFixed(3)} segundos.` : `A ${(tiempo - antes).toFixed(3)} segundos de tu récord, ${reloj(antes)}.`;
  pitido(mejor ? 1040 : 620, 0.5); sombra.visible = false; dibujarMenu(); pantalla('fin');
  $('puestoFin').textContent = ''; if (mejor && nombre) subir($('puestoFin'));
}

// Clasificación online
let nombre = leer('nombre', ''), clave = leer('clave', null), vuelveA = 'menu', pedido = 0;
async function subir(donde) {
  const id = c.def.id, n = ++pedido, r = record;
  if (!clave) guardar('clave', clave = online.nuevaClave());
  donde.textContent = 'Publicando tu tiempo…';
  try {
    const d = await online.publicar({ circuito: id, nombre, jugador: clave, t: r.t, traza: r.traza, moto: r.moto });
    if (n === pedido) { donde.textContent = `Vas en el puesto ${d.puesto} de la clasificación.`; listar(d.tiempos); } return true;
  } catch (e) { if (n === pedido) donde.textContent = e.message; return false; }
}
function listar(tiempos) {
  $('lista').replaceChildren(...tiempos.map((x) => { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'); const m = document.createElement('small'); a.textContent = x.nombre; m.textContent = MOTOS.find((q) => q.id === x.moto)?.nombre ?? ''; b.textContent = reloj(x.t / 1000); li.append(a, m, b); return li; }));
}
async function verTabla() {
  vuelveA = fase; const n = ++pedido, e = $('estadoTabla'); record = leer('record:' + c.def.id, null);
  $('tituloTabla').textContent = c.def.nombre; $('lista').replaceChildren(); e.textContent = 'Cargando tiempos…';
  $('publicar').hidden = !record; $('nombre').value = nombre; if (record) $('miTiempo').textContent = `Tu récord: ${reloj(record.t)}`;
  pantalla('tabla');
  try { const d = await online.mejores(c.def.id); if (n === pedido) { listar(d.tiempos); e.textContent = d.tiempos.length ? '' : 'Todavía no hay tiempos. Estrénala tú.'; } } catch (x) { if (n === pedido) { e.textContent = x.message; $('publicar').hidden = true; } }
}
const cerrarTabla = () => { pedido++; pantalla(vuelveA); };
const alMenu = () => { if (sombra) sombra.visible = false; moto.colocar(20); pantalla('menu'); };
const pausar = () => { if (fase === 'carrera' || fase === 'salida') { previa = fase; pantalla('pausa'); } };
const seguir = () => { teclas.clear(); pantalla(previa); };

// Controles
const teclas = new Set(), MAPA = { KeyW: 'gas', ArrowUp: 'gas', KeyS: 'freno', ArrowDown: 'freno', KeyA: 'izq', ArrowLeft: 'izq', KeyD: 'der', ArrowRight: 'der', Space: 'freno' };
addEventListener('keydown', (e) => {
  const corriendo = fase === 'carrera' || fase === 'salida';
  if (e.code === 'Escape' && !e.repeat) { corriendo ? pausar() : fase === 'tabla' ? cerrarTabla() : fase === 'pausa' ? seguir() : 0; return; }
  if (e.code === 'KeyR' && !e.repeat && fase !== 'menu' && fase !== 'tabla') return empezar();
  if (MAPA[e.code] && corriendo) { teclas.add(MAPA[e.code]); e.preventDefault(); }
});
addEventListener('keyup', (e) => teclas.delete(MAPA[e.code]));
addEventListener('blur', () => { teclas.clear(); pausar(); }); document.addEventListener('visibilitychange', () => document.hidden && pausar());
for (const b of document.querySelectorAll('[data-tecla]')) {
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); teclas.add(b.dataset.tecla); });
  for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(x, () => teclas.delete(b.dataset.tecla));
  b.addEventListener('contextmenu', (e) => e.preventDefault());
}
let giro = 0;
function entrada(dt) {
  const meta = (teclas.has('izq') ? 1 : 0) - (teclas.has('der') ? 1 : 0); giro += T.MathUtils.clamp(meta - giro, -dt * 7, dt * 7);
  return { gas: teclas.has('gas') || (tactil && !teclas.has('freno')) ? 1 : 0, freno: teclas.has('freno'), giro };
}

// Sonido sintetizado
let au;
function encender() {
  if (au || !sonido) return; try {
    const x = new AudioContext(), vol = x.createGain(), motor = x.createGain(), f = x.createBiquadFilter(), o1 = x.createOscillator(), o2 = x.createOscillator();
    vol.gain.value = 0.5; motor.gain.value = 0; f.type = 'lowpass'; o1.type = 'sawtooth'; o2.type = 'square'; o1.connect(f); o2.connect(f); f.connect(motor).connect(vol).connect(x.destination); o1.start(); o2.start();
    const buf = x.createBuffer(1, x.sampleRate, x.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const r = x.createBufferSource(), rg = x.createGain(), rf = x.createBiquadFilter(); r.buffer = buf; r.loop = true; rf.type = 'bandpass'; rf.frequency.value = 1100; rg.gain.value = 0; r.connect(rf).connect(rg).connect(vol); r.start();
    au = { x, vol, motor, f, o1, o2, rg };
  } catch { au = null; }
}
function pitido(hz, s = 0.14) { if (!au || !sonido) return; const o = au.x.createOscillator(), g = au.x.createGain(), n = au.x.currentTime; o.frequency.value = hz; g.gain.setValueAtTime(0.25, n); g.gain.exponentialRampToValueAtTime(0.001, n + s); o.connect(g).connect(au.vol); o.start(); o.stop(n + s); }
// Loza y madera por los suelos
function estruendo() {
  if (!au || !sonido) return; const x = au.x, n = x.currentTime;
  for (let i = 0; i < 9; i++) { const o = x.createOscillator(), g = x.createGain(), k = n + Math.random() * 0.45; o.type = 'triangle'; o.frequency.value = i < 3 ? 110 + Math.random() * 90 : 1700 + Math.random() * 3200; g.gain.setValueAtTime(0.0001, n); g.gain.setValueAtTime(i < 3 ? 0.3 : 0.07, k); g.gain.exponentialRampToValueAtTime(0.0005, k + 0.16); o.connect(g).connect(au.vol); o.start(n); o.stop(k + 0.2); }
}
function sonar(gas) {
  if (!au) return; const n = au.x.currentTime, on = sonido && (fase === 'carrera' || fase === 'salida'), marcha = marchaDe(moto.vel) - 1, rpm = 0.3 + 0.7 * vueltas(moto.vel) + marcha * 0.05, hz = (40 + rpm * 105) * (0.75 + mod.punta / 130);
  au.o1.frequency.setTargetAtTime(hz, n, 0.04); au.o2.frequency.setTargetAtTime(hz / 2, n, 0.04); au.f.frequency.setTargetAtTime(350 + rpm * 1100 + gas * 700, n, 0.05);
  au.motor.gain.setTargetAtTime(on ? 0.05 + gas * 0.06 : 0, n, 0.05); au.rg.gain.setTargetAtTime(on && moto.suelo ? Math.min(0.2, moto.fuera ? moto.vel * 0.005 : 0) : 0, n, 0.05);
}

// Dentro de una venta la cámara no atraviesa paredes ni techo.
function encerrar(p) {
  const l = moto.dentro, q = c.cerca(p.x, p.z, moto.idx), r = c.rumbo[q.idx], f = l.lado * q.lat - c.hw, a = c.relativo(l, q.idx, q.s), f2 = T.MathUtils.clamp(f, 3.9, 11.6), a2 = T.MathUtils.clamp(a, 0.5, l.largo - 0.5);
  p.x += Math.cos(r) * l.lado * (f2 - f) + Math.sin(r) * (a2 - a); p.z += -Math.sin(r) * l.lado * (f2 - f) + Math.cos(r) * (a2 - a); p.y = Math.min(p.y, q.yPista + 2.75);
}
function ponerCamara(k) {
  const v = moto.vel, ax = v > 4 ? moto.vx / v : Math.sin(moto.h), az = v > 4 ? moto.vz / v : Math.cos(moto.h), mx = ax * 0.45 + Math.sin(moto.h) * 0.55, mz = az * 0.45 + Math.cos(moto.h) * 0.55, D = moto.dentro ? 3.6 : 5 + v * 0.035;
  const p = new T.Vector3(moto.x - mx * D, moto.y + 2.25, moto.z - mz * D); camara.position.lerp(p, k); if (moto.dentro) encerrar(camara.position);
  camara.position.y = Math.max(camara.position.y, c.suelo(camara.position.x, camara.position.z, c.cerca(camara.position.x, camara.position.z, moto.idx)) + 0.8);
  mirada.lerp(p.set(moto.x + mx * 5, moto.y + 1.1, moto.z + mz * 5), Math.min(1, k * 1.8)); camara.lookAt(mirada);
  const fov = (camara.aspect < 1 ? 76 : 60) + v * 0.38 + moto.impulso * 7; camara.fov += (fov - camara.fov) * k; camara.updateProjectionMatrix();
}

function verFantasma() {
  const f = t * 10, i = Math.floor(f), a = record.traza[i], b = record.traza[i + 1]; if (!a || !b) { sombra.visible = false; return; }
  const k = f - i, m = (n) => a[n] + (b[n] - a[n]) * k, dh = Math.atan2(Math.sin(b[3] - a[3]), Math.cos(b[3] - a[3]));
  sombra.ver({ x: m(0), y: m(1), z: m(2), h: a[3] + dh * k, incl: m(4) });
}

function simular(dt) {
  const antes = moto.avance, habia = moto.impulso; moto.paso(dt, entrada(dt)); t += dt;
  if (traza.length <= t * 10) traza.push([moto.x, moto.y, moto.z, moto.h, moto.incl].map((x) => Math.round(x * 100) / 100));
  if (moto.golpe > 5) { aviso('¡Golpe!', 'mal', 0.7); pitido(90, 0.25); } if (moto.caida > 6) for (let i = 0; i < 12; i++) polvo.echa(moto.x, moto.y, moto.z);
  if (moto.impulso > habia && moto.impulso > 0.35) { aviso('Impulso', 'bien', 0.7); pitido(760, 0.2); }
  if (moto.tira.length) { for (const q of moto.tira) mundo.ventas[q.local.k].tira(q.k, q.vx, q.vz); moto.tira.length = 0; aviso('¡A volar!', 'bien', 0.8); estruendo(); }
  if (moto.premio) { moto.premio = false; aviso('¡Buen provecho! Impulso', 'bien', 1.2); pitido(980, 0.3); }
  const q = parciales.length + 1;
  if (q < 4 && moto.avance >= (c.largo * q) / 4) { parciales.push(t); const r = record?.parciales?.[q - 1]; if (r !== undefined) { const d = t - r; $('delta').textContent = signo(d); $('delta').className = d < 0 ? 'bien' : 'mal'; } pitido(880, 0.08); }
  if (moto.lejos) { moto.colocar(Math.max(0, moto.avance)); aviso('De vuelta a la pista', 'mal', 1); }
  if (moto.avance >= c.largo) terminar(t - dt + (dt * (c.largo - antes)) / Math.max(1e-6, moto.avance - antes));
}

const enMenu = () => fase === 'menu' || fase === 'fin' || fase === 'tabla';
// En el suelo, cada rueda descansa sobre su propio punto: ni se hunde en bordillos ni flota en rampas.
const EJE = 0.68, pie = { y: 0, cabeceo: 0 };
function apoyada() {
  if (!moto.suelo) return moto;
  const alto = (k) => { const x = moto.x + Math.sin(moto.h) * k, z = moto.z + Math.cos(moto.h) * k; return c.suelo(x, z, c.cerca(x, z, moto.idx)); }, a = alto(EJE), b = alto(-EJE);
  pie.y = (a + b) / 2; pie.cabeceo = -Math.atan2(a - b, EJE * 2); return { ...moto, ...pie };
}
let ultimo = performance.now();
function cuadro(ahora) {
  requestAnimationFrame(cuadro); const dt = Math.min(0.1, (ahora - ultimo) / 1000); ultimo = ahora;
  let gas = 0;
  if (fase === 'salida') {
    const a = Math.ceil(cuenta); cuenta -= dt; const n = Math.ceil(cuenta);
    if (cuenta <= 0) { pantalla('carrera'); aviso('¡Dale!', 'grande', 0.8); pitido(880, 0.4); } else if (n < a) { aviso(String(n), 'grande', 1); pitido(440); }
  }
  if (fase === 'carrera') { acum += dt; while (acum >= PASO && fase === 'carrera') { simular(PASO); acum -= PASO; } gas = entrada(0).gas; }
  else if (enMenu()) { acum += dt; while (acum >= PASO) { const e = piloto(c, moto); moto.paso(PASO, e); acum -= PASO; } if (moto.lejos) moto.colocar(moto.avance % c.largo); }

  if (fase !== 'pausa') {
    if (moto.suelo && moto.vel > 8 && Math.random() < dt * ((moto.fuera ? 40 : 0) + (c.def.agarre < 0.9 ? moto.vel * 0.9 : 0))) polvo.echa(moto.x - Math.sin(moto.h) * 0.8, moto.y, moto.z - Math.cos(moto.h) * 0.8);
    polvo.paso(dt); modelo.ver(apoyada()); if (sombra?.visible) verFantasma();
    if (enMenu()) {
      orbita += dt * 0.16; const a = moto.h - 1.5 + Math.sin(orbita) * 0.6, D = camara.aspect < 1 ? 5.2 : 3.7;
      camara.position.set(moto.x + Math.sin(a) * D, moto.y + 1.15, moto.z + Math.cos(a) * D); camara.fov = 50;
      mirada.set(moto.x, moto.y + (camara.aspect < 1 ? 0.1 : 0.75), moto.z); camara.lookAt(mirada);
      // La moto queda a la derecha en horizontal y arriba en vertical: el menú ocupa el resto.
      const w = innerWidth, h = innerHeight; camara.setViewOffset(w, h, w > h ? -w * 0.17 : 0, w > h ? h * 0.06 : h * 0.12, w, h);
    } else { camara.clearViewOffset(); ponerCamara(1 - Math.exp(-7 * dt)); }
    $('reloj').textContent = reloj(t);
    if (fase === 'carrera' || fase === 'salida') { puntosMapa(); panel(moto.vel, moto.impulso, c.def.acento, dt); }
    if (avisoT > 0 && (avisoT -= dt) <= 0) $('aviso').textContent = '';
  }
  sonar(gas); mundo.lluvia?.forEach((l) => { l.visible = !moto.dentro; });
  mundo.paso(fase === 'pausa' ? 0 : dt, camara); sol.position.set(moto.x, moto.y, moto.z).addScaledVector(SOL, 110); sol.target.position.set(moto.x, moto.y, moto.z);
  pintar(); ajustar(dt);
}

// El acabado de cine se quita solo si el equipo no puede con él.
function pintar() { if (nitidez > 0.65) cine(escena, camara, fase === 'carrera' ? T.MathUtils.clamp((moto.vel - 22) / 36, 0, 1) : 0); else render.render(escena, camara); }

// Si el equipo va justo, baja la resolución poco a poco hasta que vaya fluido.
let nitidez = 1, lentos = 0, vistos = 0;
function ajustar(dt) { vistos++; if (dt > 0.024) lentos++; if (vistos < 50) return; if (lentos > 30 && nitidez > 0.5) { nitidez *= 0.85; medir(); } vistos = lentos = 0; }
function medir() { render.setPixelRatio(Math.min(devicePixelRatio, tactil ? 1.5 : 1.75) * nitidez); render.setSize(innerWidth, innerHeight, false); camara.aspect = innerWidth / innerHeight; camara.updateProjectionMatrix(); }
addEventListener('resize', medir); medir();
$('correr').onclick = $('otra').onclick = $('repetir').onclick = empezar; $('seguir').onclick = seguir; $('pausar').onclick = pausar;
$('salir').onclick = $('cambiar').onclick = alMenu;
$('verTabla').onclick = $('verTablaFin').onclick = verTabla; $('cerrar').onclick = cerrarTabla;
$('publicar').onsubmit = async (e) => {
  e.preventDefault(); const b = $('enviar'); nombre = $('nombre').value.replace(/\s+/g, ' ').trim(); b.disabled = true;
  if (await subir($('estadoTabla'))) guardar('nombre', nombre); else nombre = leer('nombre', ''); b.disabled = false;
};
$('son').onclick = () => { sonido = !sonido; guardar('sonido', sonido); dibujarMenu(); };
document.body.classList.toggle('tactil', tactil); $('marca').textContent = NOMBRE;
await document.fonts.load('800 40px Saira').catch(() => {});
ponerMoto(mod); cargar(0); pantalla('menu'); requestAnimationFrame(cuadro);
if (location.hash === '#prueba') window.prueba = { teclas, piloto, get c() { return c; }, get moto() { return moto; }, get fase() { return fase; }, get modelo() { return modelo; }, SOL, get t() { return t; }, cargar, empezar, render, pintar, ponerMoto, MOTOS, get mundo() { return mundo; }, camara: ponerCamara, cam: camara, apoyada, escena, sol, ya() { cuenta = 0.001; } };
