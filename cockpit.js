// Classic script. All dimensions are logical; the caller owns the canvas transform.
function cockpit(ctx, w, h, steer, speed, time) {
  if (!(w > 0 && h > 0)) return;
  const unit = h / 1000, edge = w / (2 * unit), pi = Math.PI;
  const fit = Math.min(1, edge / 300), anchor = 923;
  const kmh = Math.max(0, speed || 0);
  let c = ctx;
  function gradient(y, end, ...colors) {
    const g = c.createLinearGradient(0, y, 0, end);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function path(points) {
    c.beginPath(); c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  }
  function line(color, size, ...points) {
    path(points); c.strokeStyle = color; c.lineWidth = size; c.stroke();
  }
  function panel(color, ...points) {
    path(points); c.closePath(); c.fillStyle = color; c.fill();
  }
  function disc(x, y, r, color) {
    c.beginPath(); c.arc(x, y, r, 0, 2 * pi); c.fillStyle = color; c.fill();
  }
  function arc(r, from, to, size, color) {
    c.beginPath(); c.arc(0, 0, r, from, to); c.lineWidth = size; c.strokeStyle = color; c.stroke();
  }
  function both(draw) {
    c.save(); draw(); c.restore();
    c.save(); c.scale(-1, 1); draw(); c.restore();
  }
  function bolt(x, y) {
    disc(x, y + 1, 6, '#07090a'); disc(x, y, 4.6, gradient(y-5, y+4, '#aaa395', '#242629', '#62615a'));
    disc(x, y, 2.2, '#141516'); line('#000', 1, x-2, y+2, x+2, y-2);
  }
  function cluster() {
    c.translate(0, anchor); c.scale(fit, fit); c.translate(0, -anchor);
  }
  function dial(x, rpm) {
    c.save(); c.translate(x, 955);
    disc(0, 1, 64, '#030506'); disc(0, 0, 61, gradient(-61, 61, '#8d8272', '#272729', '#121419', '#585453'));
    disc(0, 0, 57, gradient(-56, 56, '#030406', '#181a1c'));
    arc(49, .75*pi, 2.25*pi, 1, '#a67245');
    arc(50, 1.92*pi, 2.25*pi, 4, '#e24a23');
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 11px Arial, sans-serif';
    for (let i = 0; i <= 40; i++) {
      const a = (.75 + 1.5*i/40)*pi, u = Math.cos(a), v = Math.sin(a), r = i%5 ? 45 : 40;
      line(i > 31 ? '#ff6233' : '#ffca85', i%5 ? 1 : 2.6, r*u, r*v, 50*u, 50*v);
      if (!(i%5)) { c.fillStyle = '#ffdbab'; c.fillText(String(rpm ? i/5 : i*4), 32*u, 32*v); }
    }
    c.font = 'bold 8px Arial, sans-serif'; c.fillStyle = '#de9f61'; c.fillText(rpm ? 'RPM × 1k' : 'KM/H', 0, 19);
    c.restore();
  }
  function interior() {
    // Hood, pressed ridges and the parked blades at the base of the glass.
    const e = edge;
    panel(gradient(761, 824, '#ae7652', '#683d2c', '#362623', '#131415'), -e,807,-e*.71,780,-e*.46,768,0,763,e*.46,768,e*.71,780,e,807,e,840,-e,840);
    both(() => {
      line('#edb77e99', 2, 0,764,e*.46,769,e*.71,781);
      panel('#20171688', e*.36,770,e*.49,771,e*.76,812,e*.65,812);
      line('#e6a36777', 2, e*.36,770,e*.65,812);
    });
    for (const base of [-.14, .71]) {
      const x = e*base;
      line('#111315', 6, x,817,x-.21*e,793,x-.31*e,790);
      line('#696561', 1.5, x,814,x-.21*e,790,x-.31*e,787);
      line('#101114', 6, x-.64*e,786,x-.31*e,790,x-.04*e,801);
      line('#7c7167', 1.4, x-.64*e,783,x-.31*e,787,x-.04*e,798);
      line('#08090a', 9, x-.37*e,789,x-.26*e,791);
    }
    panel(gradient(798, 882, '#0a0c0e','#414040','#242629','#191b1d'), -e,790,-e*.69,810,0,815,e*.69,810,e,790,e,1010,-e,1010);
    both(() => {
      panel(gradient(830,1000,'#514d48','#202225','#141719','#090a0c'), 0,867,e,814,e,1005,0,1005);
      line('#888174', 1.6, 0,867,e,814);
      line('#08090b', 5, 0,887,e,842);
      line('#494847', 1.5, 0,891,e,846);
      line('#060709', 3, 0,910,e,871);
      if (e > 370) {
        c.save(); c.translate(251, 879); c.transform(1, -.047, -.23, 1, 0, 0);
        const length = Math.min(218, e-299);
        panel('#080b0d',0,0,length,0,length,79,0,79);
        line('#66615a',2,0,0,0,79,length,79);
        for (let y=7; y<77; y+=12) {
          line('#303235',6,6,y,length-6,y); line('#686459',1.4,6,y-3,length-6,y-3);
        }
        line('#181a1c',8,length*.63,2,length*.63,77);
        line('#8a877e',3,length*.63-13,34,length*.63+13,34);
        bolt(length+18,8); bolt(length+18,73);
        c.restore();
      }
    });
    c.save(); cluster();
    panel(gradient(808,965,'#63594d','#313135','#101114','#06080a'),-278,1010,-228,871,-194,832,-105,809,105,809,194,832,228,871,278,1010);
    panel('#080a0c',-241,1010,-202,887,-154,858,154,858,202,887,241,1010);
    both(() => {
      line('#65615b',2,0,857,154,857,203,887,242,1010);
      bolt(193,909); bolt(217,982);
    });
    // Small scuffs in the hard plastic and on the binnacle lip.
    let seed = 397;
    const rand = () => ((seed = seed*16807%2147483647)/2147483647);
    for (let i=0; i<650; i++) {
      const x = (rand()*2-1)*e/fit, y = 867+rand()*140;
      if (Math.abs(x)>208) line(i%2 ? '#fff4d91a' : '#00000044', .4+rand(), x,y,x+rand()*9,y-rand()*2);
    }
    dial(-125, true); dial(125, false);
    panel(gradient(881,989,'#373331','#111315','#48423a'), -60,893,-51,883,51,883,60,893,60,990,-60,990);
    panel(gradient(887,985,'#211912','#0f0e0b','#191510'), -57,895,-49,886,49,886,57,895,57,987,-57,987);
    c.fillStyle = '#ffc47e'; c.font = 'bold 14px Arial, sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('KM/H',0,971);
    c.restore();
  }
  function needle(x, value) {
    c.save(); c.translate(x,955); c.rotate((.75+1.5*Math.min(1,value))*pi);
    panel('#ff632f',-11,-2,48,-.6,48,.6,-11,2); line('#ffd789',1,0,0,47,0);
    disc(0,0,7,'#393737'); disc(0,0,5,'#090b0d'); c.restore();
  }
  function wheel() {
    c.save(); c.translate(0,1096);
    const angle = Math.max(-1, Math.min(1, steer || 0))*1.12;
    // Lighting stays fixed while the leather seams and alignment tape turn.
    const a = pi+.2, b = 2*pi-.2;
    arc(275,a,b,57,'#050607'); arc(275,a,b,51,'#191a1c');
    arc(281,a,b,36,gradient(-307,-100,'#44423e','#222426','#0b0c0d'));
    arc(290,a,b,15,gradient(-300,-130,'#57524b','#2a2928','#0e1012'));
    arc(298,a,b,2,'#97897688'); arc(253,a,b,5,'#0d0e10');
    c.rotate(angle);
    c.setLineDash([4,5]); arc(260,0,2*pi,1.8,'#988675'); c.setLineDash([]);
    for (const seam of [-.83,-.75,.75,.83]) {
      c.save(); c.rotate(seam);
      line('#070809',4,0,-300,0,-249); line('#6f665b',1,3,-300,3,-249); c.restore();
    }
    arc(275,1.5*pi-.054,1.5*pi+.054,55,gradient(-303,-247,'#ac7116','#ffe577','#e8ad20','#8e5a0a'));
    c.restore();
  }
  ctx.save(); ctx.translate(w*.5,0); ctx.scale(unit,unit); ctx.lineJoin='round'; ctx.lineCap='butt';
  const density = ctx.getTransform ? Math.hypot(ctx.getTransform().a,ctx.getTransform().b) : unit;
  const scale = Math.min(2.5, density, 4096/(2*edge));
  // Cache only the bottom strip, not a pair of full-screen transparent layers.
  if (typeof document !== 'undefined' && scale > 0) {
    let cache = cockpit.strip;
    if (!cache || cache.edge !== edge || cache.scale !== scale) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(edge*2*scale); canvas.height = Math.ceil(240*scale);
      c = canvas.getContext('2d'); c.setTransform(scale,0,0,scale,edge*scale,-760*scale); c.lineJoin='round';
      interior(); c = ctx; cache = cockpit.strip = {canvas,edge,scale};
    }
    ctx.drawImage(cache.canvas,-edge,760,cache.canvas.width/scale,cache.canvas.height/scale);
  } else interior();
  both(() => {
    const width = Math.min(101, edge*.109);
    c.translate(edge,0); c.scale(width/100,1);
    panel('#090a0c',-71,0,1,0,1,873,-109,831,-58,745,-11,339);
    panel(gradient(0,851,'#29282a','#101215','#2d2d2e','#141618'),-59,0,1,0,1,861,-96,828,-48,745,-3,339);
    line('#b596714f',3,-65,0,-7,339,-53,746,-104,830);
    line('#050608',6,-31,0,20,339,-20,748,-64,813);
    bolt(-37,796);
  });
  cluster();
  const rpm = kmh < 35 ? .12 + kmh*.018 : .44 + (kmh-35)%40*.008;
  needle(-125, rpm+.007*Math.sin((time||0)*17)); needle(125, kmh/160);
  for(let i=0; i<11; i++) {
    ctx.fillStyle = i < rpm*11 ? (i>7 ? '#ff5427' : '#ffb13a') : '#493423';
    ctx.fillRect(-48+i*9,895,6,5);
  }
  ctx.font='bold 65px Consolas, monospace'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillStyle='#ffbb58'; ctx.shadowColor='#ff8b1d99'; ctx.shadowBlur=6*scale;
  ctx.fillText(String(Math.round(kmh)),0,934,104); ctx.shadowBlur=0;
  wheel(); ctx.restore();
}
