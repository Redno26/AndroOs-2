$('#bRec').innerHTML = ic('recent');
$('#bCC').innerHTML = ic('cc');
document.querySelectorAll('[data-b]').forEach(b => b.querySelector('i').innerHTML = ic(b.dataset.b));
const send = (path, headers = {}, body) => fetch(path, {method: 'POST', headers: {'X-AndroOS': '1', ...headers}, body});

apps.nav = ['Navegador', '', '#2e86de', b => {
  b.innerHTML = '<input class="full" placeholder="Busca o escribe una dirección"><br><br><button class="pill">Abrir</button><p>Se abre en una ventana aparte. Ciérrala para volver a AndroOS.</p>';
  const inp = b.querySelector('input');
  const go = () => {
    const t = inp.value.trim();
    const url = /^https?:\/\//.test(t) ? t : /^\S+\.\S+$/.test(t) ? 'https://' + t : 'https://duckduckgo.com/?q=' + encodeURIComponent(t);
    send('/browse', {'X-URL': encodeURI(url)});
  };
  b.querySelector('button').onclick = go;
  inp.onkeydown = e => { if (e.key === 'Enter') go(); };
}];

apps.apk = ['Instalador', '', '#27ae60', b => {
  b.innerHTML = '<p>Instalar apps Android (experimental). Primero activa Android una sola vez por sesión.</p><br><button class="pill" data-a="setup">Activar Android</button> <button class="pill" data-a="open">Abrir Android</button><br><br><input type="file" accept=".apk" class="full"><pre></pre>';
  b.querySelector('[data-a=setup]').onclick = () => send('/android-setup');
  b.querySelector('[data-a=open]').onclick = () => send('/android-open');
  b.querySelector('input').onchange = e => {
    const f = e.target.files[0];
    if (f) send('/apk', {}, f);
  };
  setInterval(async () => {
    const r = await fetch('/apk-log').then(x => x.json()).catch(() => null);
    if (r) b.querySelector('pre').textContent = r.log;
  }, 2000);
}];

const pref = (k, v) => {
  if (v !== undefined) localStorage.setItem(k, v);
  document.body.style.setProperty('--dark', localStorage.getItem('oscuro') || 0.15);
  root.style.setProperty('--acc', localStorage.getItem('acento') || '#ff8a3d');
  root.style.setProperty('--round', localStorage.getItem('forma') || '50%');
};

apps.ajustes[3] = b => {
  b.innerHTML = '<h3>AndroOS x86_64</h3><p>Versión 0.2</p><br><p>Fondo</p>' +
    [1, 2, 3].map((n, i) => `<button class="thumb" data-w="${i}" style="background-image:url(/wall/${n}.jpg)" aria-label="Fondo ${n}"></button>`).join('') +
    '<p>Tu propia imagen</p><input type="file" accept="image/*"><p>Oscurecer fondo</p><input type="range" min="0" max="0.6" step="0.05" id="os">' +
    '<p>Color</p><input type="color" id="col"><p>Iconos</p><button class="pill" data-f="50%">Redondos</button> <button class="pill" data-f="22%">Cuadrados</button><br><br><button class="pill" id="th">Modo claro u oscuro</button>';
  b.querySelectorAll('[data-w]').forEach(x => x.onclick = () => wall(x.dataset.w));
  b.querySelectorAll('[data-f]').forEach(x => x.onclick = () => pref('forma', x.dataset.f));
  b.querySelector('#th').onclick = theme;
  const os = b.querySelector('#os'), col = b.querySelector('#col');
  os.value = localStorage.getItem('oscuro') || 0.15;
  os.oninput = () => pref('oscuro', os.value);
  col.value = localStorage.getItem('acento') || '#ff8a3d';
  col.oninput = () => pref('acento', col.value);
  b.querySelector('[type=file]').onchange = async e => {
    if (!e.target.files[0]) return;
    const img = await createImageBitmap(e.target.files[0]);
    const k = Math.min(1, 1920 / Math.max(img.width, img.height));
    const c = Object.assign(document.createElement('canvas'), {width: img.width * k, height: img.height * k});
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    localStorage.setItem('propio', c.toDataURL('image/jpeg', 0.85));
    wall('own');
  };
};
pref();
for (const id of ['nav', 'apk']) { $('#grid').append(icon(id)); $('#all').append(icon(id)); }
$('#dock').prepend(icon('nav'));
