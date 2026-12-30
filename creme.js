// A água que vira creme sob o dedo. WebGL2: uma textura guarda altura do creme, quanto já engrossou e a onda da água.
window.Creme = function (tela, o) {
  var gl = tela.getContext('webgl2', {alpha: false, antialias: false, powerPreference: 'high-performance'});
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
  gl.getExtension('OES_texture_float_linear');
  var V = '#version 300 es\nin vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var RUIDO = 'float ac(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ac(i),ac(i+vec2(1,0)),f.x),mix(ac(i+vec2(0,1)),ac(i+vec2(1,1)),f.x),f.y);}';
  var CONTA = '#version 300 es\nprecision highp float;in vec2 u;out vec4 c;uniform sampler2D T;uniform vec2 px,A,B,di;uniform float asp,R,on,dt,tg,sem,ini;' + RUIDO +
    'void main(){vec4 s=texture(T,u),n=texture(T,u+vec2(0,px.y)),z=texture(T,u-vec2(0,px.y)),l=texture(T,u+vec2(px.x,0)),w=texture(T,u-vec2(px.x,0)),m=(n+z+l+w)*.25;' +
    'float ond=s.b+(s.b-s.a)*.988+(m.b-s.b)*.9;float vez=step(1e-5,dt);c.a=mix(s.a,s.b,vez);c.b=mix(s.b,ond*.988*(1.-.35*step(.05,s.r)*s.g),vez);' +
    'float mole=1.-s.g;c.r=mix(s.r,m.r,.10*vez*mole*mole*mole);' +
    'vec2 p=vec2(u.x*asp,u.y),ab=B-A;float L=length(ab);vec2 ds=L>1e-5?ab/L:di,q=p-A;float k=clamp(dot(q,ds),0.,L);float d=length(q-ds*k),r=R*(1.+.16*(ru(p*9.+sem)-.5)+.07*(ru(p*31.)-.5)),x=d/r,v=dot(q,vec2(-di.y,di.x))/r,atras=dot(q,di)/r,peso=1.;if(ini<.5&&atras<0.){x=abs(v);peso=smoothstep(-.42,-.04,atras);}' +
    'float ris=(sin(v*9.+sem)+sin(v*17.+sem*2.1+p.x*2.)*.8+sin(v*29.+sem*.7)*.55+sin(v*43.)*.3)/2.65;' +
    'float al=.4+.30*ris*(1.-x*x)+.62*exp(-pow((x-.8)/.13,2.));al*=smoothstep(1.,.9,x)*(.86+.28*ru(p*5.+sem));float dentro=on*peso*smoothstep(1.,.88,x);' +
    'c.r=mix(c.r,max(al,c.r*.35),dentro*.5);c.b-=on*peso*.03*exp(-x*x*.8)*(1.-s.g);' +
    'c.g=c.r>.03?min(1.,s.g+dt/tg):0.;c.r=min(c.r,1.3);}';
  var PINTA = '#version 300 es\nprecision highp float;in vec2 u;out vec4 c;uniform sampler2D T;uniform vec2 px;uniform sampler2D X;uniform float asp,t,esc,tx;uniform float lut[17];' + RUIDO +
    'float eng(float g){float x=clamp(g,0.,1.)*16.;int i=int(min(x,15.));return mix(lut[i],lut[i+1],x-float(i));}' +
    'float alt(vec2 q){vec4 s=texture(T,q);return s.r*eng(s.g);}' +
    'void main(){vec4 s=texture(T,u);float h=s.r*eng(s.g);vec2 e=px*1.15;float hx=alt(u+vec2(e.x,0))-alt(u-vec2(e.x,0)),hy=alt(u+vec2(0,e.y))-alt(u-vec2(0,e.y));' +
    'vec2 p=vec2(u.x*asp,u.y);' +
    // água escura, com faixas de luz do estúdio refletidas
    'float bx=texture(T,u+vec2(e.x,0)).b-texture(T,u-vec2(e.x,0)).b,by=texture(T,u+vec2(0,e.y)).b-texture(T,u-vec2(0,e.y)).b;' +
    'vec2 q1=p*vec2(1.3,3.6),q2=p*vec2(3.4,9.);vec2 m=vec2(ru(q1+vec2(t*.08,t*.05)),ru(q1+vec2(9.-t*.06,4.+t*.08)))-.5;m+=.4*(vec2(ru(q2-t*.10),ru(q2+20.+t*.09))-.5);' +
    'vec2 on=vec2(bx,by)*3.2;on/=1.+length(on)*2.6;vec2 nw=m*.2-on;float y=p.y+p.x*.22+nw.y*1.5+nw.x*.35;' +
    'float f1=exp(-pow((y-.78)/.10,2.)),f2=exp(-pow((y-.44)/.022,2.)),f3=exp(-pow((y-.12)/.05,2.));' +
    'vec3 agua=vec3(.0069,.0056,.0048)+vec3(.584,.392,.181)*(f1*.045+f2*.075+f3*.03)+vec3(.9,.82,.7)*(pow(f2,8.)*.10+smoothstep(.06,.5,-on.y+on.x*.4)*.10);' +
    // sombra do creme na água e nele mesmo
    'vec2 L=normalize(vec2(-.62,.78));float som=0.;for(int i=1;i<9;i++){float k=float(i);som=max(som,alt(u+L*px*k*2.6)-h-k*.055);}som=smoothstep(0.,.34,som);agua*=1.-.75*som;' +
    'vec3 N=normalize(vec3(-hx*esc,-hy*esc,1.)),Lz=normalize(vec3(L*.95,.62));float df=dot(N,Lz)*.5+.5;df=df*df;float media=(alt(u+vec2(px.x*7.,0))+alt(u-vec2(px.x*7.,0))+alt(u+vec2(0,px.y*7.))+alt(u-vec2(0,px.y*7.)))*.25,oc=clamp(1.-(media-h)*1.5,.45,1.12);' +
    'float br=pow(max(0.,dot(N,normalize(Lz+vec3(0,0,1)))),70.),br2=pow(max(0.,dot(N,normalize(vec3(.7,-.3,.9)))),24.);' +
    'vec3 cr=mix(vec3(.36,.25,.15),vec3(.93,.875,.80),clamp(df*1.24*oc*(1.-.42*som),0.,1.));cr+=vec3(1.,.97,.92)*br*.34+vec3(.584,.392,.181)*br2*.08;' +
    'float cob=smoothstep(.035,.11,h),leite=smoothstep(.02,.3,s.r)*smoothstep(0.,.35,s.g)*(1.-cob);vec3 k=mix(agua,vec3(.34,.31,.27)*(.5+.8*f1),leite*.55);k=mix(k,cr,cob);' +
    'float le=texture(X,vec2(u.x,1.-u.y)).r*tx;k=mix(k,mix(vec3(.905,.855,.791),vec3(.0069,.0056,.0048),step(.5,cob)),le);k+=(ac(gl_FragCoord.xy*.7+fract(t))-.5)*.006;c=vec4(pow(max(k,0.),vec3(1./2.2)),1.);}';
  function prog(f) { var P = gl.createProgram(); [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(P, s); }); gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P); var u = {}; P.u = function (n) { return n in u ? u[n] : (u[n] = gl.getUniformLocation(P, n)); }; return P; }
  var P1 = prog(CONTA), P2 = prog(PINTA), W, H, asp, tx = [], fb = [], b = gl.createBuffer(), vivo = false, raf = 0, ant = 0, t = 0, fila = [], ult = null, dir = null, sem = 1, malha = new Uint8Array(24 * 24), feito = 0, parado = 0;
  gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  function medir() {
    var r = tela.getBoundingClientRect(); if (!r.width) return; var d = Math.min(devicePixelRatio || 1, 2), a = r.width / r.height, w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (tela.width === w && tela.height === h) return; tela.width = w; tela.height = h; asp = a; H = Math.min(720, Math.round(r.height)); W = Math.round(H * a); if (W > 1280) { W = 1280; H = Math.round(W / a); }
    tx.forEach(function (x) { gl.deleteTexture(x); }); for (var i = 0; i < 2; i++) { tx[i] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.HALF_FLOAT, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); }); fb[i] = fb[i] || gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb[i]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx[i], 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    malha.fill(0); feito = 0; escrever();
  }
  // desenha as letras do HTML numa textura, na mesma posição: assim elas trocam de cor em cima do creme
  var letra = document.createElement('canvas'), lx = letra.getContext('2d'), tl = gl.createTexture(), forca = 1;
  function escrever() {
    if (!o.textos) return; var r = tela.getBoundingClientRect(), d = tela.width / r.width; letra.width = tela.width; letra.height = tela.height; lx.fillStyle = '#000'; lx.fillRect(0, 0, letra.width, letra.height); lx.scale(d, d); lx.fillStyle = '#fff'; lx.textBaseline = 'alphabetic';
    o.textos.forEach(function (el) { var n = el.firstChild; if (!n) return; var c = getComputedStyle(el), g = document.createRange(), v = n.nodeValue, i = 0, tf = c.textTransform === 'uppercase'; lx.font = c.fontWeight + ' ' + c.fontSize + ' ' + c.fontFamily; lx.letterSpacing = c.letterSpacing === 'normal' ? '0px' : c.letterSpacing; var fm = lx.measureText('H'), sobe = fm.fontBoundingBoxAscent, alt = sobe + fm.fontBoundingBoxDescent;
      v.replace(/\S+/g, function (w, i) { g.setStart(n, i); g.setEnd(n, i + w.length); var b = g.getClientRects()[0]; if (b) lx.fillText(tf ? w.toUpperCase() : w, b.left - r.left, b.top - r.top + (b.height - alt) / 2 + sobe); }); });
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tl); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, letra); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); }); gl.activeTexture(gl.TEXTURE0);
  }

  function raio() { return asp > 1 ? .105 : .062; }
  function passo(a, dt) {
    gl.useProgram(P1); gl.viewport(0, 0, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, fb[1]); gl.bindTexture(gl.TEXTURE_2D, tx[0]); gl.uniform2f(P1.u('px'), 1 / W, 1 / H); gl.uniform1f(P1.u('asp'), asp); gl.uniform1f(P1.u('R'), raio()); gl.uniform1f(P1.u('dt'), dt); gl.uniform1f(P1.u('tg'), o.tempo() / 1000); gl.uniform1f(P1.u('sem'), sem);
    gl.uniform1f(P1.u('on'), a ? 1 : 0); if (a) { gl.uniform2f(P1.u('A'), a[0] * asp, a[1]); gl.uniform2f(P1.u('B'), a[2] * asp, a[3]); gl.uniform2f(P1.u('di'), a[4], a[5]); gl.uniform1f(P1.u('ini'), a[6]); } gl.drawArrays(gl.TRIANGLES, 0, 3); tx.reverse(); fb.reverse();
  }
  function conta(x, y) { var r = raio() * .8, i, j, n = 24; for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var dx = ((i + .5) / n - x) * asp, dy = (j + .5) / n - y; if (dx * dx + dy * dy < r * r && !malha[j * n + i]) { malha[j * n + i] = 1; feito++; } } if (o.mudou) o.mudou(feito / (n * n)); }
  function quadro(agora) {
    raf = 0; if (!vivo) return; var dt = Math.min(.034, (agora - ant) / 1000 || .016); ant = agora; if (!o.calmo()) t += dt;
    var n = Math.min(fila.length, 14); for (var i = 0; i < n; i++) passo(fila.shift(), i ? 0 : dt); if (!n) passo(null, dt);
    gl.useProgram(P2); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, tela.width, tela.height); gl.bindTexture(gl.TEXTURE_2D, tx[0]); gl.uniform2f(P2.u('px'), 1 / W, 1 / H); gl.uniform1f(P2.u('asp'), asp); gl.uniform1f(P2.u('t'), t); gl.uniform1i(P2.u('X'), 1); forca += (o.alfa() - forca) * Math.min(1, dt * 14); gl.uniform1f(P2.u('tx'), forca); gl.uniform1f(P2.u('esc'), 4.2 * H / 720); gl.uniform1fv(P2.u('lut'), o.curva()); gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = requestAnimationFrame(quadro);
  }
  medir(); addEventListener('resize', medir);
  if (document.fonts) document.fonts.ready.then(escrever);
  return {
    escrever: escrever,
    ligar: function (v) { vivo = v; if (v) { medir(); if (!raf) { ant = performance.now(); raf = requestAnimationFrame(quadro); } } },
    traco: function (x, y, novo) { if (novo || !ult) { ult = [x, y]; dir = null; sem = Math.random() * 6; } var dx = (x - ult[0]) * asp, dy = y - ult[1]; if (!novo && Math.hypot(dx, dy) < .004) return; var c = Math.hypot(dx, dy) || 1, ini = dir ? 0 : 1, f = Math.min(1, c * 14); if (!dir) dir = [dx / c, dy / c]; dir = [dir[0] + (dx / c - dir[0]) * f, dir[1] + (dy / c - dir[1]) * f]; c = Math.hypot(dir[0], dir[1]) || 1; dir = [dir[0] / c, dir[1] / c]; fila.push([ult[0], ult[1], x, y, dir[0], dir[1], ini]); ult = [x, y]; conta(x, y); },
    solta: function () { ult = null; }, limpar: function () { tela.width = 0; fila = []; medir(); if (o.mudou) o.mudou(0); }
  };
};
