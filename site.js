(function () {
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); }, R = document.documentElement, M = window.MOVIMENTO;
  var CALMO = matchMedia('(prefers-reduced-motion:reduce)');
  function tempo(n) { return CALMO.matches ? 1 : M[n].tempo; }
  function bez(n) { var c = M[n].curva; return function (x) { if (x <= 0) return 0; if (x >= 1) return 1; var a = 0, b = 1, t = x, u, v; for (var j = 0; j < 26; j++) { u = 1 - t; v = 3 * u * u * t * c[0] + 3 * u * t * t * c[2] + t * t * t; if (Math.abs(v - x) < 1e-5) break; if (v < x) a = t; else b = t; t = (a + b) / 2; } u = 1 - t; return 3 * u * u * t * c[1] + 3 * u * t * t * c[3] + t * t * t; }; }
  var lut = new Float32Array(17), curvaPilha;
  function aplicar() { for (var k in M) { R.style.setProperty('--t-' + k, tempo(k) + 'ms'); R.style.setProperty('--c-' + k, 'cubic-bezier(' + M[k].curva.join(',') + ')'); } var f = bez('engrossar'); for (var i = 0; i < 17; i++) lut[i] = f(i / 16); curvaPilha = bez('empilhar'); }
  aplicar();
  function trocar(el, texto) { if (el._t === texto || (!el._t && el.textContent === texto)) return; el._t = texto; el.classList.add('sai'); clearTimeout(el._z); el._z = setTimeout(function () { el.textContent = texto; if (creme && agua.contains(el)) creme.escrever(); el.classList.remove('sai'); el.classList.add('entra'); el.offsetWidth; el.classList.remove('entra'); }, tempo('trocar') * .6); }

  /* água que vira creme */
  var agua = $('#agua'), tela = $('#tela'), limpar = $('#limpar'), sozinho = $('#sozinho'), demo = 0, tocou = false, virou = false;
  var creme = window.Creme && Creme(tela, {tempo: function () { return tempo('engrossar'); }, curva: function () { return lut; }, calmo: function () { return CALMO.matches; }, textos: [$('#agua-h'), $('#agua-p')], alfa: function () { return $('#agua-h').classList.contains('sai') ? 0 : 1; }, mudou: function (f) {
    limpar.hidden = f === 0; if (f > .16 && !virou) { virou = true; setTimeout(function () { if (virou) { trocar($('#agua-h'), 'Virou creme'); trocar($('#agua-p'), 'No cabelo molhado acontece o mesmo. Você borrifa um líquido e espalha um creme.'); } }, tempo('engrossar') * .7); }
    if (f === 0 && virou) { virou = false; trocar($('#agua-h'), 'Passe o dedo na água'); trocar($('#agua-p'), 'É assim que a máscara se comporta: líquida até encontrar a água, creme depois.'); } }});
  if (creme) agua.classList.add('pinta'); if (!creme) { agua.classList.add('sem-gl'); $('.agua-bts').hidden = true; tela.remove(); $('#agua-h').textContent = 'A água faz o creme'; }
  else {
    var pos = function (e) { var r = tela.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; }, pararDemo = function () { cancelAnimationFrame(demo); demo = 0; };
    tela.addEventListener('pointerdown', function (e) { tocou = true; pararDemo(); var p = pos(e); creme.traco(p[0], p[1], true); creme.traco(p[0] + .005, p[1]); });
    tela.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' && !e.pressure) return; if (demo) { if (Math.abs(e.movementX) + Math.abs(e.movementY) < 3) return; tocou = true; pararDemo(); creme.solta(); } (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(function (x) { var p = pos(x); creme.traco(p[0], p[1]); }); });
    ['pointerleave', 'pointerup', 'pointercancel'].forEach(function (n) { tela.addEventListener(n, function (e) { if (n !== 'pointerup' || e.pointerType !== 'mouse') creme.solta(); }); });
    var mostrar = function () {                                                                    // uma pincelada em S, como quem espalha com a mão
      pararDemo(); var de = null, pe = innerWidth < innerHeight, dur = CALMO.matches ? 1 : 2600; creme.solta();
      var ponto = function (k) { return pe ? [.5 + .34 * Math.sin(k * 7.4 + .6), .60 - .34 * k] : [.30 + .60 * k, .40 + .2 * Math.sin(k * 8.2 + .4)]; };
      if (dur === 1) { for (var i = 0; i <= 160; i++) { var q = ponto(i / 160); creme.traco(q[0], q[1], i === 0); } return; }
      var feito = 0; demo = requestAnimationFrame(function anda(t) { if (de === null) { de = t; var a = ponto(0); creme.traco(a[0], a[1], true); } var k = Math.min(1, (t - de) / dur), e = k * k * (3 - 2 * k); for (; feito < e; feito = Math.min(e, feito + .012)) { var p = ponto(feito); creme.traco(p[0], p[1]); if (feito + .012 >= e) { feito = e; break; } } demo = k < 1 ? requestAnimationFrame(anda) : 0; if (!demo) creme.solta(); });
    };
    sozinho.onclick = mostrar; limpar.onclick = function () { pararDemo(); creme.limpar(); sozinho.focus({preventScroll: true}); };
    new IntersectionObserver(function (l) { creme.ligar(l[l.length - 1].isIntersecting); }, {rootMargin: '10%'}).observe(agua);
    var chegou = new IntersectionObserver(function (l) { if (l[l.length - 1].isIntersecting) { chegou.disconnect(); setTimeout(function () { if (!tocou) mostrar(); }, 500); } }, {threshold: .7}); chegou.observe(agua);
  }

  /* frasco: 36 fotos, uma por 10 graus; o dedo manda, o embalo continua e para na foto mais perto */
  var palco = $('#palco'), gc = $('#giro'), gx = gc.getContext('2d'), F = [], N = 36, ang = 0, vel = 0, gr = 0, pega = null, VISTAS = [[0, 'Frente', 'O rótulo dá quase a volta inteira. Na frente, só o que você precisa para saber o que é.'], [80, 'Modo de usar', 'De lado, os três momentos de uso, um embaixo do outro.'], [180, 'Janela', 'Atrás, uma faixa sem rótulo deixa ver o líquido e quanto ainda tem.']];
  function norma(a) { return ((a % 360) + 360) % 360; }
  function pinta() { var q = Math.round(norma(ang) / 10) % N, i, d; for (d = 0; d < N / 2 + 1; d++) { i = F[(q + d) % N]; if (i && i.ok) break; i = F[(q - d + N) % N]; if (i && i.ok) break; } if (i && i.ok && gc._i !== i) { gx.clearRect(0, 0, gc.width, gc.height); gx.drawImage(i, 0, 0, gc.width, gc.height); gc._i = i; }
    var v = 0, m = 999; VISTAS.forEach(function (x, k) { var e = Math.abs(norma(ang - x[0] + 180) - 180); if (e < m) { m = e; v = k; } }); if (palco._v !== v) { palco._v = v; $$('.fr-vistas button').forEach(function (b, k) { b.setAttribute('aria-pressed', k === v); }); trocar($('#fr-p'), VISTAS[v][2]); } palco.setAttribute('aria-valuenow', Math.round(norma(ang))); palco.setAttribute('aria-valuetext', VISTAS[v][1]); }
  function ate(alvo, dur) { cancelAnimationFrame(gr); var de = ang, dif = norma(alvo - de + 180) - 180, t0 = null, c = bez('girar'); dur = dur || tempo('girar'); gr = requestAnimationFrame(function p(t) { if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / dur); ang = de + dif * c(k); pinta(); if (k < 1) gr = requestAnimationFrame(p); }); }
  new IntersectionObserver(function (l, eu) { if (!l[l.length - 1].isIntersecting) return; eu.disconnect(); var fila = [0], i; for (i = 1; i < N; i++) fila.push(i); fila.sort(function (a, b) { return (a % 6 ? 1 : 0) - (b % 6 ? 1 : 0) || a - b; }); (function prox() { if (!fila.length) return; var k = fila.shift(), im = new Image(); im.onload = function () { im.decode().then(function () { im.ok = true; F[k] = im; gc._i = null; pinta(); }, function () {}); prox(); }; im.onerror = prox; im.src = 'img/giro/g' + (k < 10 ? '0' : '') + k + '.webp'; })(); }, {rootMargin: '120%'}).observe(palco);
  palco.addEventListener('pointerdown', function (e) { cancelAnimationFrame(gr); pega = {x: e.clientX, a: ang, h: [[e.timeStamp, e.clientX]]}; palco.setPointerCapture(e.pointerId); });
  palco.addEventListener('pointermove', function (e) { if (!pega) return; ang = pega.a - (e.clientX - pega.x) * .55; pega.h.push([e.timeStamp, e.clientX]); if (pega.h.length > 6) pega.h.shift(); pinta(); });
  ['pointerup', 'pointercancel'].forEach(function (n) { palco.addEventListener(n, function (e) { if (!pega) return; var h = pega.h, a = h[0], b = h[h.length - 1]; vel = e.timeStamp - b[0] < 60 && b[0] > a[0] ? -(b[1] - a[1]) / (b[0] - a[0]) * .55 : 0; pega = null; if (CALMO.matches) return; var ult = null; gr = requestAnimationFrame(function p(t) { if (ult === null) ult = t; var dt = Math.min(34, t - ult); ult = t; ang += vel * dt; vel *= Math.pow(.9955, dt); pinta(); if (Math.abs(vel) > .008) gr = requestAnimationFrame(p); }); }); });
  palco.addEventListener('keydown', function (e) { var d = {ArrowLeft: 10, ArrowRight: -10}[e.key]; if (e.key === 'Home') { e.preventDefault(); ate(0); } if (d) { e.preventDefault(); cancelAnimationFrame(gr); ang = Math.round((ang + d) / 10) * 10; pinta(); } });
  $$('.fr-vistas button').forEach(function (b) { b.onclick = function () { ate(VISTAS[+b.dataset.v][0]); }; });

  /* texto que acende com a rolagem */
  var ac = $('#acende'), pal = ac.textContent.split(' '); ac.setAttribute('aria-label', ac.textContent); ac.setAttribute('role', 'text'); ac.innerHTML = pal.map(function (p) { return '<span aria-hidden="true">' + p + '</span>'; }).join(' '); pal = [].slice.call(ac.children);

  /* tudo o que depende da rolagem, num quadro só */
  var topo = $('#topo'), usos = $$('.uso'), quem = $('#quem'), marcado = false;
  function rolou() {
    marcado = false; var y = scrollY, h = innerHeight; topo.classList.toggle('cheio', y > 4);
    usos.forEach(function (u, i) { if (i === usos.length - 1) return; var prox = usos[i + 1].getBoundingClientRect().top, meu = u.getBoundingClientRect(), k = CALMO.matches ? 0 : curvaPilha(Math.max(0, Math.min(1, (meu.bottom - prox) / Math.min(M.empilhar.tempo, meu.height)))); u.firstElementChild.style.transform = 'scale(' + (1 - .055 * k) + ')'; });
    if (!CALMO.matches) { var q = quem.getBoundingClientRect(), f = (-q.top + h * .15) / (q.height - h * 1.05); pal.forEach(function (s, i) { var k = Math.max(0, Math.min(1, f * (pal.length + 4) - i)); s.style.opacity = .34 + .66 * k; }); }
  }
  function pede() { if (!marcado) { marcado = true; requestAnimationFrame(rolou); } }
  addEventListener('scroll', pede, {passive: true}); addEventListener('resize', pede); rolou();

  /* dúvidas */
  $$('.faq button').forEach(function (b, i) { var c = b.closest('.faq > div'), r = c.querySelector('.resp'); r.id = 'resp' + i; b.setAttribute('aria-controls', r.id); b.onclick = function () { b.setAttribute('aria-expanded', c.classList.toggle('aberta')); }; });

  /* lista de espera */
  var ficha = $('#ficha'), enviar = $('#enviar'), et = $('#enviar-t'), ret = $('#retorno'), nome = $('#nome'), zap = $('#zap'), ok = $('#ok'), indo = false;
  function so(v) { return v.replace(/\D/g, ''); }
  var REGRA = [[nome, function () { return nome.value.trim().length > 1 ? '' : 'Escreva seu nome.'; }], [zap, function () { var n = so(zap.value); return /^[1-9][1-9]9\d{8}$/.test(n) ? '' : 'Escreva o DDD e os 9 números do celular.'; }], [ok, function () { return ok.checked ? '' : 'Marque para a gente poder avisar você.'; }]];
  function confere(r) { var m = r[1](), c = r[0].closest('.cp'); c.classList.toggle('erro', !!m); c.querySelector('small').textContent = m; r[0].setAttribute('aria-invalid', !!m); return !m; }
  zap.addEventListener('input', function () { if (zap.selectionStart !== zap.value.length) return; var n = so(zap.value).slice(0, 11); zap.value = n.length > 7 ? '(' + n.slice(0, 2) + ') ' + n.slice(2, 7) + '-' + n.slice(7) : n.length > 2 ? '(' + n.slice(0, 2) + ') ' + n.slice(2) : n; });
  REGRA.forEach(function (r) { r[0].addEventListener(r[0] === ok ? 'change' : 'blur', function () { if (r[0].value || r[0] === ok) confere(r); }); r[0].addEventListener('input', function () { if (r[0].closest('.cp').classList.contains('erro')) confere(r); }); });
  ficha.addEventListener('submit', function (e) {
    e.preventDefault(); if (indo) return; var ruins = REGRA.filter(function (r) { return !confere(r); }); if (ruins.length) { ruins[0][0].focus(); return; }
    indo = true; enviar.setAttribute('aria-disabled', 'true'); ret.textContent = '';
    if (!TRIZZON.envio) { trocar(et, 'Demonstração concluída'); ret.textContent = 'Este site ainda é uma demonstração. Seus dados não foram enviados nem guardados.'; return; }
    trocar(et, 'Enviando');
    fetch(TRIZZON.envio, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({nome: nome.value.trim(), whatsapp: so(zap.value), autorizo: true})}).then(function (r) { if (!r.ok) throw 0; trocar(et, 'Você está na lista'); ret.textContent = 'Avisamos pelo WhatsApp quando houver preço e data.'; }).catch(function () { indo = false; enviar.removeAttribute('aria-disabled'); trocar(et, 'Tentar de novo'); ret.textContent = 'Não conseguimos enviar. Confira a internet e tente de novo.'; });
  });

  /* privacidade */
  var pv = $('#priv'); $('#abre-priv').onclick = function () { pv.showModal(); }; $('#fecha-priv').onclick = function () { pv.close(); }; pv.addEventListener('click', function (e) { if (e.target === pv) pv.close(); });

  window.SITE = {aplicar: aplicar, testar: {titulo: repete, capa: repete, engrossar: function () { agua.scrollIntoView(); creme.limpar(); sozinho.click(); }, girar: function () { palco.scrollIntoView({block: 'center'}); ate(ang + 180); }, trocar: function () { palco.scrollIntoView({block: 'center'}); ate(VISTAS[(palco._v + 1) % 3][0]); }, abrir: function () { var b = $('.faq button'); b.scrollIntoView({block: 'center'}); b.click(); }, barra: function () { topo.classList.toggle('cheio'); }}};
  if (/[?&]prototipo/.test(location.search)) { var pt = document.createElement('script'); pt.src = 'fonte/ponte.js'; document.body.appendChild(pt); }
  function repete() { scrollTo(0, 0); $$('.capa-foto,.capa h1 i,.capa-txt,.capa-bts').forEach(function (x) { x.getAnimations().forEach(function (a) { a.cancel(); a.play(); }); }); }
})();
