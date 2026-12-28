// Classic script. Coordinates are in design units; render once at 2x for close passes.
function makeSprites() {
  const sprites = {}, tau = Math.PI * 2;
  let c, seed = 487723;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = a => a[Math.floor(rnd() * a.length)];
  function draw(key, w, h, paint) {
    const canvas = sprites[key] = document.createElement('canvas');
    canvas.width = w * 2; canvas.height = h * 2;
    c = canvas.getContext('2d'); c.scale(2, 2); c.lineJoin = 'round';
    paint();
    // Modulate the existing pigment only; preserve antialiasing and transparency.
    const pixels = c.getImageData(0, 0, w * 2, h * 2), d = pixels.data;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3]) {
      const n = (rnd() + rnd() - 1) * 25;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    c.putImageData(pixels, 0, 0);
  }
  function grad(x, y, u, v, ...colors) {
    const g = c.createLinearGradient(x, y, u, v);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col)); return g;
  }
  function path(p) {
    c.beginPath(); c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  }
  function poly(color, ...p) { path(p); c.closePath(); c.fillStyle = color; c.fill(); }
  function line(color, size, ...p) { path(p); c.strokeStyle = color; c.lineWidth = size; c.stroke(); }
  function box(color, x, y, w, h, rad = 0) {
    c.fillStyle = color;
    if (!rad) c.fillRect(x, y, w, h);
    else { c.beginPath(); c.roundRect(x, y, w, h, rad); c.fill(); }
  }
  function oval(color, x, y, rx, ry = rx) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, tau); c.fillStyle = color; c.fill();
  }
  function text(s, x, y, size, color) {
    c.fillStyle = color; c.font = `900 ${size}px Arial, sans-serif`; c.textAlign = 'center'; c.fillText(s, x, y);
  }
  const ink = '#1b1a19', steel = '#514839', gold = '#ffce81';
  function beam(x, y, u, v, w) {
    line('#302521', w, x, y, u, v); line('#815237', w * .45, x + w * .19, y, u + w * .19, v);
    line('#e39d5a', .8, x + w * .4, y, u + w * .4, v);
  }
  draw('pine', 218, 390, () => {
    poly(grad(100,0,116,0,'#251f18','#503321','#b27237'), 101,390,108,7,111,7,117,390);
    const shade = ['#1c2119','#27291a','#30301a','#3e3c1d'], light = ['#343718','#494920','#666027','#928036','#b69a46'];
    for (let j = 0; j < 110; j++) {
      const t = 1 - j / 111, y = 9 + t * 314, dir = j % 2 ? 1 : -1;
      const len = (5 + Math.pow(t,.8) * 94) * (.39 + .61 * rnd()), drop = len * (.12 + rnd() * .34);
      const x = 109 + 1.8 * Math.sin(y / 33);
      line('#34271b', 1 + t * 2, x,y,x+dir*len*.6,y+drop*.85,x+dir*len,y+drop);
      for (let k = 0; k < 36; k++) {
        const f = rnd(), a = x + dir * len * f, b = y + drop * f * (1.55 - .55*f) + rnd()*6;
        const r = (5 + t * 17) * (.5 + rnd()*.65) * (1.25 - .5*f);
        const dx = dir * r * (.22 + rnd()*.49), dy = r * (.75 - rnd()*1.8);
        const bright = dir > 0 && rnd() < f * .9 && dy < 2;
        poly(pick(shade), a-r*.45,b+3,a+dx,b+dy-r*.55,a+r*.45,b+1,a,b+r*.45);
        for (let m = 0; m < 7; m++) {
          const z = rnd(), xx = a + dx*z, yy = b + dy*z;
          line(pick(bright ? light : shade), .6 + rnd()*1.4, xx,yy,xx + (rnd()-.45)*r, yy - rnd()*r*.67);
        }
      }
    }
    line('#666126',1.5,109,16,109,1);
  });
  draw('bush', 184, 94, () => {
    for (let i = 0; i < 760; i++) {
      const a = (rnd()-.5)*2, x = 92 + a*54, y = 93-rnd()*9;
      const h = (13+rnd()*70)*(1-.48*a*a), dx = a*31+(rnd()-.5)*14;
      const color = pick(i < 380 ? ['#47321c','#68471c','#8b5a20'] : ['#915e22','#b68130','#d7a445','#e0a13d']);
      poly(color,x-1.6,y,x+dx*.3,y-h*.62,x+dx,y-h,x+1,y);
      if (rnd()<.38) line(a>0 ? '#ffdc7c' : '#dca44e', .7+rnd(), x+dx,y-h,x+dx*.77,y-h*.83);
    }
  });
  draw('tower', 164, 330, () => {
    for (let k=0;k<3;k++) {
      const y=125+k*68, x=35-k*6;
      beam(x,y,170-x,y+68,3); beam(164-x,y,x-6,y+68,3); beam(x,y,164-x,y,5);
    }
    beam(82,105,82,329,8);
    for (const s of [-1,1]) {
      beam(82+s*46,114,82+s*66,330,10);
      box('#584431',74+s*66,322,16,8);
    }
    poly('#45291e',12,92,152,92,103,146,61,146);
    poly('#75412a',94,104,151,95,102,146,88,146);
    const rust=grad(10,0,154,0,'#332323','#713621','#9f4928','#c7733b','#ffd188','#a14e27');
    oval(rust,82,95,72,10); box(rust,10,24,144,71);
    for (let i=0;i<630;i++) box(pick(['#44271d50','#ffda8830','#5e261c66']),10+rnd()*142,25+rnd()*61, .5+rnd()*2,1+rnd()*12);
    for (const y of [26,60,93]) {
      line('#492920',2,10,y,32,y+4,82,y+6,132,y+4,154,y);
      for(let i=14;i<154;i+=8) oval('#fac37a',i,y+5-((i-82)/30)**2,.85);
    }
    poly('#472d24',1,26,82,1,163,26,82,32);
    poly('#b26233',49,27,82,1,163,26,82,30);
    poly('#f3af61',82,1,129,27,153,26);
    beam(2,110,162,110,6);
    for(const x of [111,122]) line('#32241c',2,x,34,x,328);
    for(let y=37;y<329;y+=8) line('#6a4932',1.6,111,y,122,y);
  });
  draw('pole', 122, 363, () => {
    poly(grad(54,0,69,0,'#251e1c','#503526','#90592d','#f5b86a'),53,363,56,1,66,1,69,363);
    for(const y of [28,69]) {
      beam(15,y,60,y+35,3);beam(107,y,62,y+35,3);beam(1,y,121,y,8);
      for(const x of [9,33,89,113]) {
        box(ink,x-1.5,y-19,3,16);
        for(let q=0;q<3;q++) { box('#25302a',x-5,y-18+q*4,10,3,1); box('#dbaa68',x+1,y-18+q*4,3,1); }
      }
    }
    box('#342a21',54,208,14,10);box('#c3955f',64,208,4,9);
  });
  draw('crate', 186, 119, () => {
    function chest(x,y,w,h) {
      c.save(); c.translate(x,y);
      poly('#a28b49',0,9,19,0,w,0,w-18,9);
      poly('#76612f',w-18,9,w,0,w,h-8,w-18,h);
      box(grad(0,h,w,5,'#29291d','#514b29','#776b36'),0,9,w-18,h-9);
      for(let i=14;i<h;i+=7) line('#15191270',1,0,i,w-18,i);
      for(const u of [5,w-29]) { box('#282a20',u,9,6,h-9); line('#b69251',1,u+6,9,u+6,h);poly('#58503b',u,9,u+19,0,u+25,0,u+6,9); }
      box('#927e43',0,9,w-18,4);box('#352d1d',0,15,w-18,2);
      text('▲  03',w/2-9,h*.63,10,'#d4bc79');box('#252920',w-15,18,12,5);
      c.restore();
    }
    chest(1,56,100,60); chest(91,58,94,61); chest(38,1,98,61);
  });
  draw('rock', 178, 94, () => {
    function stone(x,y,w,h) {
      c.save(); c.translate(x,y); c.scale(w,h);
      poly('#544036',0,.84,.12,.4,.48,0,.76,.1,1,.68,.91,.94,.34,1);
      poly('#73503c',0,.84,.12,.4,.37,.38,.44,.84,.34,1);
      poly('#996946',.37,.38,.61,.26,.87,.72,.44,.84);
      poly('#d99659',.61,.26,.76,.1,1,.68,.87,.72);
      poly('#edb477',.12,.4,.48,0,.76,.1,.61,.26,.37,.38);
      poly('#bc794f',.48,0,.37,.38,.12,.4);
      poly('#71442c',.61,.26,.53,.49,.56,.37,.45,.36);
      c.restore();
    }
    stone(17,1,130,86);stone(0,42,76,52);stone(111,48,67,44);
  });
  draw('flag', 53, 236, () => {
    line(ink,3,26,236,5,47,6,27,13,13,28,5,50,2);
    path([5,47,6,27,13,13,28,5,50,2,52,157,21,189]);c.closePath();c.save();c.clip();
    box(grad(5,0,51,0,'#8e270c','#ec460d','#ff7e1b','#ffb036'),0,0,53,190);
    for(const y of [44,60,124,146,168,190]) poly(ink,0,y,53,y-32,53,y-22,0,y+10);
    poly(ink,18,69,44,54,45,85,20,100);c.translate(36,79);c.rotate(-Math.PI/2);text('07',0,0,18,'#ffdda0');c.restore();
  });
  draw('sign', 94, 132, () => {
    beam(47,65,47,132,8);box('#372e25',0,0,94,84,5);box('#ffce42',1,1,92,80,4);
    box(grad(0,78,92,1,'#ca7214','#ffb50f','#ffdf56'),3,3,88,76,2);
    poly(ink,11,5,49,5,85,41,49,77,11,77,47,41);
    for(const x of [6,88]) oval(steel,x,41,1.8);
  });
  function vehicle(truck) {
    const paint = grad(15,120,198,35,...(truck ? ['#692008','#bf3109','#ed5710','#ff9827','#ffd773'] : ['#2a291b','#444729','#676937','#91904b','#e3bf64']));
    const rim = grad(37,69,177,23,'#242321','#47443a','#79705e','#dbac6d');
    const glass = grad(110,19,119,68,'#29252a','#4b4a46','#897666','#372f2a');
    function bar(...p) {
      line('#141413',8,...p);line(rim,4,...p.map((v,i)=>v+(i%2?-1:1)));
    }
    // Differential, axle and suspension visible between the tires.
    box('#141310',27,111,166,20,7);box(ink,27,134,166,8);oval(ink,110,137,17,12);
    line('#493e30',3,53,136,99,136,107,129,116,129);
    for (const s of [-1,1]) {
      c.save();c.translate(110,0);c.scale(s,1);
      line('#b88d44',5,68,118,60,143);line('#342c25',3,68,118,60,143);
      box(grad(56,0,99,0,'#121212','#272320','#151411','#382e24'),56,90,43,70,7);
      for(let y=103;y<157;y+=8){
        for(let x=56;x<95;x+=11) {
          const d = x<76?3:-3;poly('#100f0e',x,y,x+10,y+d,x+10,y+d+3,x,y+3);
          line(s>0?'#6d5440':'#3a3027',1,x,y-1,x+10,y+d-1);
        }
      }
      line(ink,5,75,57,99,51);box(ink,92,38,17,19,4);box(s>0?'#967047':'#44372a',94,39,14,4,2);
      c.restore();
    }
    if (truck) {
      poly(paint,23,75,38,18,50,9,170,9,182,18,197,75);
      box('#211c19',47,17,126,45,7);box(glass,51,21,118,35,4);
      line('#c39a72',1,51,22,168,22);box(ink,88,22,4,34);box(ink,128,22,4,34);
      box('#ac1c05',93,11,34,5);box('#ff7948',95,11,29,2);
      poly('#271e18',15,78,33,57,187,57,205,78);
      for(let i=0;i<5;i++) line('#503727',2,34,59+i*4,186,59+i*4);
      bar(32,77,59,34,161,34,188,77);bar(56,38,100,75);bar(164,38,120,75);
      for(let i=0;i<4;i++) {box(ink,68+i*23,1,16,9,2);box('#694430',70+i*23,2,12,3);}
    } else {
      poly('#2b2620',23,82,38,15,47,8,173,8,182,15,197,82);
      poly(glass,34,65,48,17,172,17,186,65);
      poly('#eaae662b',48,17,128,17,89,57,39,57);
      for(const x of [58,130]) {box('#251f1a',x,43,32,22,6);box('#332c22',x+4,30,24,17,4);}
      bar(28,78,40,14,47,9,173,9,180,14,192,78);
      bar(47,12,165,70);bar(173,12,55,70);
      box('#151411',35,5,150,8,3);box(rim,38,5,144,2);
      for(let i=0;i<6;i++){box(ink,53+i*20,0,14,8,2);box('#6f5536',55+i*20,1,11,2);}
    }
    const top = truck ? 76 : 62;
    poly(paint,14,top,206,top,201,119,187,128,33,128,19,119);
    box('#ffdc8f',15,top,190,2);box('#362c20',36,top+4,148,2);
    box('#18171488',42,top+7,136,116-top-7,3);box(paint,44,top+8,132,114-top-8,3);
    for(const s of [-1,1]) {
      c.save();c.translate(110,0);c.scale(s,1);
      poly('#181714',68,77,78,67,96,68,105,88,104,114,84,119,68,113);
      poly(s>0?'#786148':'#3f372c',75,77,79,69,95,69,103,88,99,86,93,77);
      box('#100f0e',71,79,23,33,4);box('#820d06',73,81,19,29,3);
      box('#ff2e0a',74,82,17,12,2);box('#ffae69',75,83,14,3);
      box('#f5c992',74,96,17,4);box('#f6440c',74,102,17,5);
      for(let i=0;i<7;i++) line('#6e140960',.8,75+i*2,82,75+i*2,110);
      c.restore();
    }
    box('#151413',13,115,194,17,4);box(rim,15,115,190,4);box('#463b31',20,121,180,5);
    for(const x of [36,174]) {box('#181614',x-10,114,20,18,2);box('#dc420d',x-6,124,12,10,3);box(ink,x-3,126,6,5);}
    for(let i=0;i<230;i++) {
      const x=22+rnd()*175, y=127-24*rnd()**2;
      box(pick(['#a474464d','#dfb67342','#2e221a66']),x,y,rnd()*3,rnd()*2);
    }
    if(truck) {
      box(ink,94,85,32,5,2);text('D U N E',110,106,17,'#492319');
      for(let k=0;k<3;k++) poly('#ffce7b',46+k*7,109,55+k*7,90,59+k*7,90,50+k*7,109);
      text('12',156,107,17,'#fff3c9');
    } else {
      box('#efe1b9',49,72,29,26);text('07',63,93,22,ink);
      box('#2a291e',148,70,27,40,3);box('#706233',150,73,23,34,2);
      line('#38321f',3,151,74,171,105);line('#38321f',3,171,74,151,105);box('#211e18',156,69,10,41);
      // Radial staggered tread and deeply inset steel hub.
      c.save();c.translate(110,81);
      oval('#181613',0,0,40);
      for(let k=0;k<40;k++) {
        c.save();c.rotate(k*tau/40);box('#191714',-2.6,-41,5.4,10,1);
        box(k<17?'#78624b':'#3b352e',-2.5,-41,4.8,1.6);c.restore();
      }
      oval(grad(-26,22,25,-27,'#131210','#302b26','#544739'),0,0,36);
      oval('#141311',0,0,29);oval('#968266',0,0,22);oval('#302a23',0,1,20);
      oval('#635846',0,1,16);
      for(let k=0;k<8;k++) {c.rotate(tau/8);oval('#141311',0,14,3.5);oval('#dfb780',0,8,1.3);}
      oval('#211f1b',0,0,6);oval('#756246',1,-1,4);c.restore();
    }
    box('#181513',87,118,46,13,2);box('#cfb783',90,119,40,11);text(truck?'RX  12':'RX  07',110,128,10,'#2b251d');
  }
  draw('jeep',220,160,()=>vehicle(false));
  draw('truck',220,160,()=>vehicle(true));
  return sprites;
}
