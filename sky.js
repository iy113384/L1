// Static, opaque backdrop. All distances in the atmosphere are measured in sky heights.
function makeSky(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(w,h), pixels = image.data;
  let seed = 90752;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const table = new Float32Array(65536);
  for (let i=0;i<table.length;i++) table[i] = random() - .5;
  const mix = (a,b,t) => a+(b-a)*t;
  const sat = a => Math.min(1,Math.max(0,a));
  function noise(x,y) {
    const i = Math.floor(x), j = Math.floor(y);
    const a = (i&255), b = (i+1)&255, c = (j&255)<<8, d = ((j+1)&255)<<8;
    x -= i; y -= j;
    x *= x*(3-2*x); y *= y*(3-2*y);
    return mix(mix(table[c+a],table[c+b],x), mix(table[d+a],table[d+b],x), y);
  }
  function cloud(x,y) {
    let sum = 0, amp = 1;
    for (let i=0; i<7; i++) {
      sum += noise(x,y)*amp;
      x = x*2.09+31; y = y*2.02+7; amp *= .55;
    }
    return sum;
  }
  const stops = [[0,36,67,86],[.21,91,119,134],[.37,175,156,147],
                 [.51,242,168,113],[.64,255,199,123],[.84,235,161,107],[1,185,131,115]];
  let k = 1;
  for (let y=0;y<h;y++) {
    const v = y/h;
    if (v>stops[k][0]) k++;
    const s = stops[k-1], t = stops[k], f = (v-s[0])/(t[0]-s[0]);
    const red = mix(s[1],t[1],f), green = mix(s[2],t[2],f), blue = mix(s[3],t[3],f);
    for (let x=0;x<w;x++) {
      const dx = (x-.72*w)/h, dy = v-.57, r = Math.sqrt(dx*dx+dy*dy);
      const glow = Math.exp(-3.3*r), hot = Math.exp(-15*r);
      // Two scales of wind shear: banks with scalloped edges above trailing cirrus.
      const u = x/h, drift = noise(u*2, v*4)*.11 + noise(u*7,v*16)*.015;
      const a = u*2.6 + 14, b = (v+drift)*7.5 + v*v*13 + 51;
      const density = cloud(a,b) + .16 - .61*v - .22*glow;
      const veil = sat((noise(u*3+7,b*3)+noise(u*11,b*9)*.38-.17)*1.5);
      const cover = sat(.48+density*3.6)*.88;
      const rim = sat(1-Math.abs(density+.075)*6)*sat(2.4*v+.36*glow);
      const light = sat(v*1.36 + glow*.32 - density*.66);
      const streak = veil*(.26+v)*62 + (random()-.5)*3;
      const i = 4*(y*w+x);
      pixels[i] = mix(red,37+193*light,cover) + rim*55 + streak + glow*84 + hot*102;
      pixels[i+1] = mix(green,59+76*light,cover) + rim*40 + streak*.78 + glow*50 + hot*94;
      pixels[i+2] = mix(blue,78+35*light,cover) + rim*19 + streak*.59 + glow*4 + hot*108;
      pixels[i+3] = 255;
    }
  }
  ctx.putImageData(image,0,0);
  const sx = w*.72, sy = h*.57;
  const halo = ctx.createRadialGradient(sx,sy,0,sx,sy,h*.205);
  halo.addColorStop(0,'#fffef4'); halo.addColorStop(.21,'#fff9c8');
  halo.addColorStop(.33,'#ffe9a299'); halo.addColorStop(1,'#ffac4100');
  ctx.fillStyle = halo; ctx.fillRect(0,0,w,h);
  ctx.fillStyle = '#ffffed'; ctx.beginPath(); ctx.arc(sx,sy,h*.047,0,Math.PI*2); ctx.fill();
  const scene = ctx.getImageData(0,0,w,h), p = scene.data;
  // Partial cross sections of each massif. The middle pass stays open below the sun.
  const ranges = [
    [[.65,.64,.59,.67,.7,.72,.78,.81,.84,.78,.74,.69,.72,.64,.6,.64,.62],[175,122,109],[254,186,122]],
    [[.61,.54,.64,.59,.69,.76,.8,.85,.87,.83,.79,.76,.71,.62,.56,.64,.57],[111,91,100],[240,158,102]],
    [[.62,.69,.65,.75,.79,.84,.87,.89,.91,.88,.85,.81,.78,.73,.7,.61,.67],[64,73,88],[196,122,86]],
    [[.73,.74,.81,.84,.85,.9,.92,.94,.945,.93,.9,.87,.84,.825,.77,.72,.71],[40,59,70],[127,91,78]],
    [[.8,.84,.86,.89,.92,.93,.96,.97,.98,.96,.94,.94,.9,.87,.84,.82,.8],[23,43,52],[79,71,66]]
  ];
  for (let layer=0;layer<ranges.length;layer++) {
    const [profile,shade,sun] = ranges[layer], z = layer*25+13;
    const crest = new Float32Array(w), trees = new Float32Array(w);
    const rough = [1,1.25,1,.55,.38][layer];
    for (let x=0;x<w;x++) {
      const u = x/w, j = Math.floor(u*16);
      const base = mix(profile[j],profile[j+1],u*16-j);
      let detail = 0, scale = 21, amp = .068;
      for (let l=0;l<8;l++) {
        detail += amp*noise(u*scale,z+l); scale *= 2.13; amp *= .57;
      }
      crest[x] = h*(base + detail*rough*sat(.28+Math.abs(u-.5)*2.6));
    }
    if (layer>=3) {
      for (let x=0;x<w;x++) {
        const ht = (layer-2)*h*.012*random()*(.65+noise(x/h*10,z));
        const half = Math.ceil(ht*.22);
        for(let j=-half;j<=half;j++) if(x+j>=0 && x+j<w)
          trees[x+j] = Math.max(trees[x+j],ht-Math.abs(j)*3.8);
      }
    }
    for (let x=0;x<w;x++) {
      const u = x/w, side = u<.72 ? 1 : -1;
      const backlight = Math.exp(-Math.abs(x-sx)/h*2.15);
      const start = Math.max(0,Math.floor(crest[x]-trees[x]));
      for(let y=start;y<h;y++) {
        const depth = (y-crest[x])/h, v = y/h;
        // Follow slanting gullies down the rock face; sample the parent ridge at two scales.
        const warp = noise(u*23,v*13+z)*.029 + noise(u*74,v*39+z)*.009;
        const q = u-depth*(side*.19+noise(u*9,z)*.72)+warp*sat(depth*35);
        const m = Math.max(0,Math.min(w-1,Math.round(q*w)));
        const span = Math.max(2,Math.round(w*.012));
        const normal = (crest[Math.min(w-1,m+span)]-crest[Math.max(0,m-span)])/h;
        const crag = noise(q*80,z+v*6)*.57 + noise(q*208,v*22)*.38 + noise(q*457,v*68)*.27;
        const tilt = side*normal*12 + crag + noise(q*23,z)*.42;
        const lit = sat(tilt-.055)*(.76-.08*layer)*sat(1-depth*5.8);
        const mist = sat(depth*3.6)*(.64-.09*layer);
        const haze = backlight*(1-layer*.18)*sat(1.44-(v-.57)*2.6);
        const grain = (random()-.5)*5 + crag*13;
        const i = 4*(y*w+x);
        for(let c=0;c<3;c++) {
          const stone = mix(shade[c],sun[c],lit)+grain;
          const fog = c===0 ? 252 : c===1 ? 172 : 113;
          p[i+c] = mix(mix(stone,fog,mist),fog,haze*.87);
        }
      }
    }
  }
  ctx.putImageData(scene,0,0);
  return canvas;
}
