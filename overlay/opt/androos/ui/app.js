const $ = s => document.querySelector(s);
const root = document.documentElement;
const api = path => fetch(path, {method: 'POST', headers: {'X-AndroOS': '1'}}).catch(() => {});
let timer, recent = [];

const apps = {
  ajustes: ['Ajustes', '⚙️', '#6c5ce7', b => {
    b.innerHTML = '<h3>AndroOS x86_64</h3><p>Versión 0.1, sesión live (amd64)</p><br><p>Fondo</p>' +
      ['Noche', 'Atardecer', 'Océano'].map((n, i) => `<button class="pill" data-w="${i}">${n}</button> `).join('') +
      '<br><br><button class="pill" id="th">Cambiar tema</button>';
    b.querySelectorAll('[data-w]').forEach(x => x.onclick = () => wall(x.dataset.w));
    b.querySelector('#th').onclick = theme;
  }],
  calc: ['Calculadora', '🧮', '#e17055', b => {
    b.innerHTML = '<input class="full num" id="d" readonly><div class="keys">' +
      [...'C()/789*456-123+0.⌫='].map(k => `<button>${k}</button>`).join('') + '</div>';
    const d = b.querySelector('#d');
    b.querySelector('.keys').onclick = e => {
      if (!e.target.matches('button')) return;
      const k = e.target.textContent;
      if (d.value === 'Error') d.value = '';
      if (k === 'C') d.value = '';
      else if (k === '⌫') d.value = d.value.slice(0, -1);
      else if (k === '=') {
        try {
          if (!/^[\d+\-*/.() ]+$/.test(d.value) || d.value.includes('**')) throw 0;
          const r = Function(`return (${d.value})`)();
          d.value = Number.isFinite(r) ? +r.toPrecision(12) : 'Error';
        } catch { d.value = 'Error'; }
      } else d.value += k;
    };
  }],
  notas: ['Notas', '📝', '#fdcb6e', b => {
    b.innerHTML = '<textarea class="full" placeholder="Escribe tu nota"></textarea>';
    const t = b.firstChild;
    t.value = localStorage.getItem('nota') || '';
    t.oninput = () => localStorage.setItem('nota', t.value);
  }],
  reloj: ['Reloj', '⏱️', '#00b894', b => {
    b.innerHTML = '<div class="num" id="now"></div><div class="num" id="sw">0.0 s</div><button class="pill" id="go">Iniciar o pausar</button> <button class="pill" id="zero">Reiniciar</button>';
    let acc = 0, start = null;
    const total = () => acc + (start ? Date.now() - start : 0);
    b.querySelector('#go').onclick = () => {
      if (start) { acc = total(); start = null; } else start = Date.now();
    };
    b.querySelector('#zero').onclick = () => { acc = 0; start = null; };
    timer = setInterval(() => {
      b.querySelector('#now').textContent = new Date().toLocaleTimeString('es');
      b.querySelector('#sw').textContent = (total() / 1000).toFixed(1) + ' s';
    }, 100);
  }],
  term: ['Terminal', '⌨️', '#2d3436', b => {
    b.innerHTML = '<pre>Terminal simulada de AndroOS. Escribe "ayuda".\n</pre><input class="full" aria-label="Comando">';
    const [out, inp] = b.children;
    const cmds = {
      ayuda: () => 'ayuda, fecha, info, apps, eco, limpiar',
      fecha: () => new Date().toLocaleString('es'),
      info: () => 'AndroOS 0.1 x86_64',
      apps: () => Object.values(apps).map(a => a[0]).join(', '),
      eco: a => a
    };
    inp.onkeydown = e => {
      if (e.key !== 'Enter') return;
      const [c, ...a] = inp.value.trim().split(' ');
      if (c === 'limpiar') out.textContent = '';
      else out.textContent += `$ ${inp.value}\n${Object.hasOwn(cmds, c) ? cmds[c](a.join(' ')) : 'Comando desconocido'}\n`;
      inp.value = '';
      b.scrollTop = b.scrollHeight;
    };
    inp.focus();
  }]
};

function icon(id) {
  const [name, glyph, color] = apps[id];
  const el = document.createElement('button');
  el.className = 'icon';
  el.innerHTML = `<i style="--c:${color}">${ic(id)}</i>${name}`;
  el.onclick = () => openApp(id);
  return el;
}

const layers = ['drawer', 'win', 'recents', 'cc'];
function show(id) {
  layers.forEach(l => $('#' + l).classList.toggle('on', l === id));
  document.body.classList.toggle('open', !!id && id !== 'cc');
}

// Cada app conserva su contenido en segundo plano para el cambio de recientes
const views = {};
function openApp(id) {
  if (!views[id]) {
    views[id] = document.createElement('div');
    $('#wbody').append(views[id]);
    clearInterval(id === 'reloj' ? timer : 0);
    apps[id][3](views[id]);
  }
  Object.entries(views).forEach(([k, v]) => v.hidden = k !== id);
  $('#wname').textContent = apps[id][0];
  recent = [id, ...recent.filter(x => x !== id)];
  show('win');
}

function showRecents() {
  const box = $('#recents');
  box.replaceChildren(...recent.map(icon));
  if (!recent.length) box.textContent = 'No hay apps recientes';
  show(box.classList.contains('on') ? null : 'recents');
}

const theme = () => localStorage.setItem('claro', root.classList.toggle('light') ? '1' : '');
const wall = n => {
  const src = (n === 'own' && localStorage.getItem('propio')) || `/wall/${[1, 2, 3][n] || 1}.jpg`;
  document.body.style.setProperty('--wall', `url("${src}")`);
  localStorage.setItem('fondo', n);
};
root.classList.toggle('light', !!localStorage.getItem('claro'));
wall(localStorage.getItem('fondo') || 0);

Object.keys(apps).forEach(id => { $('#grid').append(icon(id)); $('#all').append(icon(id)); });
['notas', 'calc', 'term', 'ajustes'].forEach(id => $('#dock').append(icon(id)));

$('#bDrawer').onclick = () => { show('drawer'); $('#q').focus(); };
$('[data-close]').onclick = $('#bMin').onclick = () => show(null);
$('#recents').onclick = e => { if (e.target.id === 'recents') show(null); };
$('#bRec').onclick = showRecents;
$('#bCC').onclick = () => $('#cc').classList.toggle('on');
$('#bTheme').onclick = theme;
$('#bri').oninput = e => $('#dim').style.opacity = (100 - e.target.value) / 100;
$('#vol').onchange = e => api('/volume/' + e.target.value);
document.querySelectorAll('[data-power]').forEach(btn => btn.onclick = () => {
  if (btn.dataset.sure) return api('/' + btn.dataset.power);
  const label = btn.textContent;
  btn.dataset.sure = 1;
  btn.textContent = 'Pulsa otra vez para confirmar';
  setTimeout(() => { delete btn.dataset.sure; btn.textContent = label; }, 3000);
});
$('#q').oninput = e => [...$('#all').children].forEach(el =>
  el.hidden = !el.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
document.onkeydown = e => { if (e.key === 'Escape') show(null); };
document.oncontextmenu = e => e.preventDefault();

const lock = $('#lock');
let y0 = 0;
const unlock = () => lock.classList.add('off');
lock.onpointerdown = e => { y0 = e.clientY; lock.setPointerCapture(e.pointerId); };
lock.onpointerup = e => { if (y0 - e.clientY > -10) unlock(); };
lock.onkeydown = e => { if (['Enter', ' ', 'ArrowUp'].includes(e.key)) unlock(); };
lock.focus();

function clock() {
  const d = new Date();
  $('#hora').textContent = $('#big').textContent = d.toLocaleTimeString('es', {hour: '2-digit', minute: '2-digit'});
  $('#date').textContent = d.toLocaleDateString('es', {weekday: 'long', day: 'numeric', month: 'long'});
}
async function status() {
  try {
    const s = await (await fetch('/status')).json();
    $('#red').textContent = s.net ? ic('net') + s.net : 'Sin red';
    $('#bat').innerHTML = ic('bat') + (s.battery === null ? 'CA' : `${s.battery}%${s.charging ? ' cargando' : ''}`);
  } catch {
    $('#red').textContent = 'Sin datos';
  }
}
clock(); status();
setInterval(clock, 1000);
setInterval(status, 10000);
