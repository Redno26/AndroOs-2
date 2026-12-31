(() => {
  const boot = $('#boot'), count = $('#count');
  let left = 5;
  const enter = () => { clearInterval(auto); boot.classList.add('off'); lock.focus(); };
  const stop = () => { clearInterval(auto); count.textContent = 'Elige una opción'; };
  const tick = () => count.textContent = `AndroOS se inicia en ${left} s. Mueve el ratón para quedarte aquí.`;
  const auto = setInterval(() => { if (--left) tick(); else enter(); }, 1000);
  tick();
  boot.onpointermove = boot.onkeydown = stop;
  boot.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return stop();
    const a = b.dataset.b;
    stop();
    if (a === 'start') enter();
    else if (a === 'theme') theme();
    else if (a === 'info') $('#info').textContent = `AndroOS 0.1, ${navigator.hardwareConcurrency} núcleos, pantalla ${screen.width}×${screen.height}`;
    else if (b.dataset.sure) api('/' + a);
    else { b.dataset.sure = 1; count.textContent = 'Pulsa otra vez para confirmar'; }
  };
  boot.querySelector('button').focus();
})();
