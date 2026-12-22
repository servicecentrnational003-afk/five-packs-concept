const $ = s => document.querySelector(s);

/* Sardines: the middle tin repeats without a seam */
{
  let mid = 1; const col = { head: '#E9452B', middle: '#F7C52B', tail: '#1F8A5B' }, shelf = $('#shelf');
  const tin = k => { const i = document.createElement('i'); i.style.cssText = `background-image:url(img/fish-${k}.svg);background-color:${col[k]}`; return i; };
  shelf.append(tin('head'), tin('middle'), tin('tail'));
  const say = () => { const n = mid + 2; $('#len').textContent = `${n} tins, ${(n * 10.5).toLocaleString('en')} cm of fish`; shelf.setAttribute('aria-label', `A row of ${n} tins forming one fish`); $('#less').disabled = !mid; $('#more').disabled = mid > 17; };
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
  $('#more').onclick = () => { shelf.insertBefore(tin('middle'), shelf.lastChild); mid++; say(); shelf.scrollTo({ left: 1e5, behavior: calm() }); };
  $('#less').onclick = () => { shelf.children[mid].remove(); mid--; say(); };
  say();
}

/* Hot sauce: a real burn line, moved by the slider */
{
  const c = $('#burn'), g = c.getContext('2d', { willReadFrequently: true }), W = c.width, H = c.height, heat = $('#heat');
  const load = s => new Promise((ok, no) => { const i = new Image; i.onload = () => ok(i); i.onerror = no; i.src = s; });
  const read = i => { g.clearRect(0, 0, W, H); g.drawImage(i, 0, 0, W, H); return g.getImageData(0, 0, W, H); };
  const label = () => { const v = +heat.value, s = Math.round((2500 * Math.pow(124, v / 100)) / 500) * 500; $('#shu').textContent = `about ${s.toLocaleString('en')} Scoville`; heat.setAttribute('aria-valuetext', $('#shu').textContent); };
  label();
  Promise.all([load('img/label.jpg'), load('img/label-2.jpg'), load('img/label-3.jpg'), load('img/burn-field.png')]).then(([a, a2, a3, b]) => {
    const arts = [a, a2, a3].map(i => read(i).data); g.clearRect(0, 0, W, H); const fd = read(b).data, n = W * H, f = new Float32Array(n), r = new Float32Array(n);
    for (let i = 0; i < n; i++) { f[i] = (fd[i * 4] * 256 + fd[i * 4 + 1]) / 65535 * 160 - 40; r[i] = .82 + .36 * fd[i * 4 + 2] / 255; }
    const out = g.createImageData(W, H), o = out.data; let q = 0;
    const draw = () => { q = 0; const T = -14 + heat.value * .62, art = arts[heat.value < 45 ? 0 : heat.value < 83 ? 1 : 2]; /* 22,000 and 135,000 Scoville */
      for (let i = 0, p = 0; i < n; i++, p += 4) { const d = f[i] - T;
        if (d < 0) { o[p + 3] = 0; continue; }
        const ch = Math.exp(-d * d / 2.6), br = d < 26 ? Math.exp(-Math.pow(d / 5.5, 1.4)) * (1 - ch) * .74 * r[i] : 0, ye = d < 40 ? Math.exp(-Math.pow(d / 12, 1.6)) * .26 * (1 - ch - br) : 0, k = 1 - ch - br - ye;
        o[p] = art[p] * k + 18 * ch + 107 * br + 201 * ye; o[p + 1] = art[p + 1] * k + 12 * ch + 52 * br + 138 * ye; o[p + 2] = art[p + 2] * k + 9 * ch + 19 * br + 60 * ye; o[p + 3] = Math.min(255, d * 420);
      } g.putImageData(out, 0, 0); };
    draw(); heat.addEventListener('input', () => { label(); if (!q) q = requestAnimationFrame(draw); });
  }).catch(() => { load('img/label.jpg').then(i => g.drawImage(i, 0, 0, W, H)); });
}

/* Light bulbs */
{
  const t = { 2200: 'That is 2200 kelvin, the colour of a candle. For long dinners.', 2700: 'That is 2700 kelvin, warm evening light. For the sofa.', 4000: 'That is 4000 kelvin, clear and neutral. For the desk.' };
  const set = k => { $('#bulbs').dataset.k = k; $('#kn').textContent = k; $('#kelvin').textContent = t[k]; };
  document.querySelectorAll('[name=k]').forEach(i => i.addEventListener('change', () => set(i.value)));
  set(document.querySelector('[name=k]:checked').value);
}

/* Dog: one real card gives the size of a millimetre on this screen */
{
  const cal = $('#cal'), set = () => { const mm = cal.value / 85.6; $('#card').style.width = cal.value + 'px'; const r = $('#real').style; r.width = `${mm * 137}px`; r.height = `${mm * 166}px`; r.backgroundSize = `${mm * 137}px auto`; };
  cal.addEventListener('input', set); set();
}

/* Flat files */
{
  const F = [['comprida', 'Sardine tin wrap', 'Comprida, 105 × 172 mm, 3 pages.', 1980], ['last-match-labels', 'Hot sauce labels', 'Last Match, 150 × 80 mm, 3 pages.', 873], ['last-match-box', 'Hot sauce carton', 'Last Match three pack, 155 × 170 × 50 mm.', 909], ['veine', 'Soap wrap', 'Veine, 136 × 174 mm, 3 pages.', 1772], ['skumring', 'Bulb box', 'Skumring, 75 × 75 × 130 mm, 3 pages.', 1061], ['actual-dog', 'Dog food bag', 'Actual Dog, 320 × 520 × 96 mm, 3 pages.', 982]];
  const box = $('#tabs'), b = F.map((f, i) => { const e = document.createElement('button'); e.type = 'button'; e.role = 'tab'; e.id = 'tab-' + f[0]; e.setAttribute('role', 'tab'); e.setAttribute('aria-controls', 'sheet'); e.textContent = f[1]; e.onclick = () => pick(i); box.append(e); return e; });
  const pick = i => { const f = F[i], m = $('#flat'); m.height = f[3]; m.src = `img/flat-${f[0]}.jpg`; m.alt = `Flat dieline of the ${f[1].toLowerCase()}`; $('#spec').textContent = f[2]; $('#pdf').href = `pdf/${f[0]}.pdf`; $('#sheet').setAttribute('aria-labelledby', 'tab-' + f[0]); b.forEach((e, j) => { e.setAttribute('aria-selected', i === j); e.tabIndex = i === j ? 0 : -1; }); };
  box.addEventListener('keydown', e => { const s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!s) return; e.preventDefault(); const i = (b.indexOf(document.activeElement) + s + b.length) % b.length; pick(i); b[i].focus(); });
  pick(0);
}
