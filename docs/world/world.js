// Local coordinates for every part start at its bottom-centre anchor.
const World=(()=>{
  const {length,blend,layers,biomes}=worldRig;
  const wrap=i=>biomes[Math.max(0,i)%biomes.length];
  const paths=new Map();
  function noise(n,seed){
    let h=Math.imul(n,0x9e3779b1)^seed;
    h=Math.imul(h^(h>>>16),0x7feb352d);
    h=Math.imul(h^(h>>>15),0x846ca68b);
    return ((h^(h>>>16))>>>0)/4294967296;
  }
  function transition(m){
    // Start the route in the middle of the first palette, with no wrap at zero.
    const i=Math.max(0,Math.floor((m-blend/2)/length));
    const u=Math.max(0,m+blend/2-(i+1)*length)/blend;
    return [wrap(i),wrap(i+1),u*u*(3-2*u)];
  }
  function palette(from,next,t){
    return from.palette.map((color,j)=>{
      if(!t)return '#'+color;
      const a=parseInt(color,16),b=parseInt(next.palette[j],16);
      const channel=s=>Math.round(((a>>s)&255)*(1-t)+((b>>s)&255)*t);
      return 'rgb('+channel(16)+','+channel(8)+','+channel(0)+')';
    });
  }
  function draw(c,w,h,ground,m,time,opt={}){
    const d=m*6,seed=opt.seed??worldRig.seed,hidden=opt.hidden||{};
    const [from,next,mix]=transition(m);
    const [sky,haze,far,ridge,bank,,,,cap,lip,stone,deep]=palette(from,next,mix);
    const eclipse=(from.eclipse??0)*(1-mix)+(next.eclipse??0)*mix;
    function path(color,s){
      if(!paths.has(s))paths.set(s,new Path2D(s));
      c.fillStyle=color;c.fill(paths.get(s));
    }
    function oval(color,x,y,a,b=a){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill();
    }
    function rect(color,x,y,a,b){
      c.fillStyle=color;c.fillRect(x,y,a,b);
    }
    function hills(speed,base,amp,color){
      c.beginPath();c.moveTo(0,h);
      for(let x=0;x<w+5;x+=5){
        const u=(x+d*speed)/65;
        c.lineTo(x,base+amp*(Math.sin(u)+.32*Math.cos(u*2.65)));
      }
      c.lineTo(w,h);c.fillStyle=color;c.fill();
    }
    // Compute each anchor from its absolute cell. Seeking, death and reload
    // therefore need no history. Overscan covers the widest scaled silhouette.
    function layer(key,paint,row=0,cloudRig,opacity=1){
      if(hidden[key])return;
      const {speed,step,lift}=layers[key];
      const off=d*speed+(key==='clouds'?time*3:0)-row%2*step/2;
      const margin=key==='skyline'?240:key==='clouds'?230:key==='grove'?120:80;
      for(let i=Math.floor((off-margin)/step);i*step<off+w+margin;i++){
        const n=i*17+row*31+key.charCodeAt(0);
        const r=noise(n,seed),solid=key==='body'||key==='surface';
        const anchor=(i+(solid?0:.42*r))*step;
        // The material changes as the boundary travels across the screen.
        const at=(anchor-w/2)/(6*speed);
        const rig=cloudRig??wrap(Math.floor(at/length)),slot=rig.slots[key];
        if(noise(n+1,seed)>=slot.density)continue;
        // Keep landmarks at least four cells apart, even at biome joins.
        let pool=slot.parts;
        if(key==='grove' && i%4 && pool.includes('gate')){
          pool=pool.filter(id=>id!=='gate');
          if(!pool.length)continue;
        }
        const part=pool[Math.floor(noise(n+2,seed)*pool.length)];
        const x=anchor-off,y=ground*(1-lift)-(key==='clouds'?r*56:0);
        const s=solid?1:slot.scale*(.72+.49*noise(n+3,seed));
        c.save();c.globalAlpha*=opacity;c.translate(x,y);c.scale(s,s);
        paint(part,r,rig.palette,step,i,s);
        c.restore();
        if(opt.anchors){
          const guide=y+(key==='body'?row*25+20:0);
          rect('#ff3377',x-4,guide-1,8,2);rect('#ff3377',x-1,guide-4,2,8);
        }
      }
    }
    const g=c.createLinearGradient(0,0,0,ground*.8);
    g.addColorStop(0,sky);g.addColorStop(1,haze);
    rect(g,0,0,w,h);
    const sunX=w*.74,sunY=ground*.28;
    const glow=c.createRadialGradient(sunX,sunY,22,sunX,sunY,112);
    glow.addColorStop(0,haze);
    glow.addColorStop(1,'#ffae5800');
    c.save();
    c.globalAlpha=.18+eclipse*.4;
    rect(glow,0,0,w,ground);
    c.restore();
    const radius=28+22*eclipse;
    oval('#fff1bb',sunX,sunY,radius);
    if(eclipse>0){
      c.save();
      c.globalAlpha=eclipse;
      oval('#ffad67',sunX,sunY,radius);
      oval('#261022',sunX-1,sunY-3,radius-3);
      c.restore();
    }
    function clouds(part,r,p){
      if(part==='cloud'){
        path('#ffffffb0','M-55 0 Q-52 -8 -32 -8 Q-27 -26 -7 -20 C5 -44 34 -30 32 -13 Q51 -13 53 -3 Q25 4 -55 0');
        oval('#ffffff85',-26,7,17,1.5);
      }else{
        const smoke=part==='smoke';
        path('#'+p[2]+(smoke?'c8':'6a'),'M-124 0 Q-88 -16 -58 -11 Q-32 -36 4 -23 Q37 -42 60 -22 Q98 -24 124 -8 Q61 -11 27 0 Q-25 13 -124 0');
        path('#'+p[1]+'65','M-91 4 Q-41 8 -3 -1 Q45 -15 103 -9 Q53 -4 26 6 Q-18 21 -91 4');
      }
    }
    const ordinaryClouds=rig=>rig.slots.clouds.parts.every(id=>id==='cloud');
    const sameClouds=ordinaryClouds(from)&&ordinaryClouds(next)&&
      from.slots.clouds.scale===next.slots.clouds.scale&&from.slots.clouds.density===next.slots.clouds.density;
    layer('clouds',clouds,0,from,sameClouds?1:1-mix);
    if(mix&&!sameClouds)layer('clouds',clouds,0,next,mix);
    layer('skyline',(part,r,p)=>{
      if(part==='caldera'){
        path(far,'M-128 0 L-83 -29 -51 -64 -27 -119 -10 -124 9 -116 29 -126 57 -66 89 -32 128 0');
        path('#'+p[3],'M9 -116 L29 -126 57 -66 89 -32 128 0 H26 L37 -27 15 -56 26 -77');
        path('#'+p[7]+'aa','M-27 -119 L-10 -124 9 -116 29 -126 22 -110 7 -107 1 -88 -19 -75 -30 -45 -58 -28 -36 -51 -28 -80 -7 -98 -10 -111');
        path('#'+p[1]+'88','M-18 -126 Q-43 -152 -22 -163 Q-58 -174 -94 -170 Q-52 -200 -1 -177 Q30 -171 13 -151 Q6 -140 28 -126 Q2 -133 -18 -126');
      }else if(part==='fang'){
        path(far,'M-132 0 L-75 -42 -80 -111 -55 -87 -39 -30 -20 -60 -33 -151 1 -179 12 -104 32 -62 49 -53 69 -126 82 -151 84 -83 108 -38 132 0');
        path('#'+p[3],'M1 -179 L12 -104 32 -62 49 -53 30 -36 53 0 H-4 L9 -45 -12 -83 M82 -151 L84 -83 108 -38 132 0 H78 L68 -39');
        path('#'+p[7]+'52','M-33 -151 L1 -179 -13 -148 -19 -105 M69 -126 L82 -151 77 -107 63 -72');
      }else if(part==='mesa'){
        path(far,'M-110 0 L-51 -35 -43 -104 -16 -106 -12 -135 28 -135 39 -55 60 -49 72 -15 106 0');
        path('#60315c40','M-2 -135 H28 L39 -55 60 -49 72 -15 106 0 H-35 L-9 -50');
        path('#fff8bf88','M-44 -104 L-16 -106 -12 -135 H28 V-129 H-7 L-9 -97 H-44');
      }else{
        path(far,'M-122 0 L-55 -74 -43 -70 -4 -145 12 -122 26 -115 49 -62 61 -70 123 0');
        path('#43357430','M-4 -145 L12 -122 26 -115 49 -62 61 -70 123 0 H8 L-10 -67 2 -86');
        path(part==='spire'?'#ffcff6a0':'#ffffffb8','M-4 -145 L12 -122 26 -115 35 -94 12 -105 4 -97 -7 -116 -30 -95');
        if(part==='spire')path('#ffe2ff88','M-4 -145 L4 -97 -12 -53');
      }
    });
    hills(.22,ground*.75,24,ridge);
    layer('grove',(part,r,p)=>{
      const [dark,mid,light]=p.slice(5,8).map(v=>'#'+v);
      if(r<.5)c.scale(-1,1);
      switch(part){
        case 'oak':
          path('#593d38','M-12 5 Q-4 -10 -7 -36 L-26 -62 -5 -49 2 -88 7 -45 28 -58 8 -29 Q5 -5 17 5');
          path('#996047','M-7 0 L-2 -13 -4 -41 1 -32 1 -8');
          for(const [x,y,a] of [[-21,-55,22],[18,-60,28],[-6,-84,29]]){
            oval(dark,x,y,a);oval(mid,x-2,y-5,a*.92);
            oval(light,x-6,y-a*.62,a*.69,a*.43);
            oval(light,x+10,y-a*.46,a*.32);
            oval('#fff6a880',x-10,y-a*.83,5,2);
          }
          break;
        case 'gate':
          path(dark,'M-31 2 L-27 -76 H-18 L-21 2 M21 2 L18 -76 H27 L31 2 M-36 -55 H36 V-48 H-36 M-47 -87 Q0 -78 47 -87 L41 -75 Q0 -68 -41 -75');
          path(mid,'M-40 -75 H40 L33 -69 H-33 M-5 -69 H5 V-54 H-5');
          rect('#ffe59f',-2,-66,4,8);
          break;
        case 'pine':
          rect(dark,-5,-39,10,43);
          for(let j=0;j<3;j++){
            c.save();c.translate(0,-15-j*27);c.scale(1-.16*j,1);
            path(dark,'M-37 0 Q-12 -25 0 -60 Q10 -25 37 0 Q20 6 0 1 Q-20 7 -37 0');
            path(mid,'M-35 -3 L0 -60 -6 -18 5 -20 -8 -6 -22 -4 -17 -11');
            path(light,'M-31 -9 Q-12 -33 0 -60 Q13 -31 30 -10 L14 -14 16 -8 -3 -15 -14 -9 -13 -15');
            c.restore();
          }
          break;
        case 'cactus':
          path(dark,'M-10 3 V-34 Q-39 -32 -37 -60 V-67 A7 7 0 0 1 -23 -67 V-55 Q-23 -47 -10 -48 V-88 A11 11 0 0 1 12 -88 V-38 Q26 -36 26 -49 V-55 A6 6 0 0 1 38 -55 V-41 Q38 -23 12 -24 V3');
          oval(mid,-2,-45,8,52);rect(light,-6,-88,3,70);
          oval('#ff7759',0,-99,8,5);oval('#ffdc80',-3,-101,4,3);
          break;
        case 'deadwood':
          path(dark,'M-18 4 L-7 -16 -11 -51 -36 -74 -46 -110 -33 -87 -17 -76 -22 -114 -10 -146 -11 -108 2 -79 26 -99 31 -132 38 -106 27 -80 12 -65 15 -38 42 -55 54 -81 50 -53 17 -23 24 4');
          path(mid,'M-10 0 L-1 -21 -5 -52 -21 -75 -7 -66 1 -79 5 -50 10 -29 8 -8 16 3');
          path(light+'65','M-11 -108 L-10 -146 -20 -111 -16 -89 M30 -115 L31 -132 35 -111 29 -92');
          break;
        case 'ruin':
          path(dark,'M-48 3 L-44 -65 -32 -68 -31 -101 -19 -113 -4 -104 17 -114 27 -95 29 -68 44 -66 50 3 H19 L16 -58 2 -75 -15 -58 -20 3');
          path(mid,'M-44 -65 L-32 -68 -31 -101 -19 -113 -22 -66 -31 -48 -36 2 H-48 M2 -75 L17 -82 29 -61 35 2 H19 L16 -58');
          path(light+'88','M-31 -101 L-19 -113 -4 -104 17 -114 25 -102 6 -94 -5 -96 -18 -101 -22 -88');
          break;
        case 'arch':
          path(dark,'M-61 4 L-51 -32 -58 -70 -50 -108 -31 -155 -17 -174 -24 -120 -16 -115 0 -133 18 -115 26 -122 24 -164 51 -125 58 -86 44 -42 58 4 H18 L26 -49 24 -77 1 -101 -23 -79 -25 -48 -16 4');
          path(mid,'M-61 4 L-51 -32 -58 -70 -50 -108 -31 -155 -37 -102 -32 -72 -40 -41 -35 4 M24 -164 L51 -125 58 -86 44 -42 58 4 H38 L35 -37 43 -77 38 -117');
          path(light+'c4','M-23 -79 L1 -101 24 -77 25 -61 15 -76 1 -86 -13 -75 -24 -55');
          path(light+'99','M-45 -71 L-38 -61 -44 -40 -40 -22 -48 -6 -46 -26 -49 -42 -43 -61 M43 -77 L49 -58 40 -37 45 -17 36 -3 40 -20 35 -37');
          break;
        case 'shard':
          for(const a of [-.53,.42,0]){
            c.save();c.rotate(a);c.scale(1,a?.62:1);
            path(dark,'M-17 0 V-87 L-3 -118 17 -92 V0');
            path(mid,'M-17 0 V-87 L-3 -118 4 -84 -4 0');
            path(light,'M-17 -87 L-3 -118 17 -92 4 -84 -3 -108');
            path('#ffffff88','M-17 -87 L4 -84 -17 -51');
            c.restore();
          }
      }
    });
    hills(.63,ground-9,6,bank);
    layer('weather',(part,r,p,step,i,scale)=>{
      const fall=part==='flakes',size=.9+1.7*r;
      const drift=part==='embers'?-29:fall?27:8;
      const y=(((r*ground+time*drift)%ground+ground)%ground-ground)/scale;
      const x=Math.sin(time*1.3+r*50)*10;
      if(part==='embers'||part==='fireflies'){
        const color=part==='embers'?'#ff7440':'#d1f282';
        oval(color+'35',x,y,size*3);oval(color,x,y,size*.75,size);
      }else if(part==='dust')oval('#fff4b599',x,y,size*4,.8);
      else if(part==='sparks'){
        oval('#83ffff45',x,y,size*3);oval('#ecffff',x,y,size);
      }else oval(fall?'#ffffffcf':'#fffbacbc',x,y,size);
    });
    layer('edge',(part,r)=>{
      if(part==='pebbles'){
        oval(deep,0,-3,11,6);oval(stone,-1,-6,8,4);
      }else if(part==='slag'){
        path(deep,'M-18 1 L-10 -8 -6 -17 1 -12 6 -19 17 1');
        path(lip,'M-10 -8 L-6 -17 -2 -8 6 -19 10 -10 3 -8 -3 -2');
      }else if(part==='ice'){
        path(cap,'M-10 1 L-13 -10 -5 -6 0 -21 5 -5 12 -9 9 1');
      }else{
        path(lip,'M-9 1 L-14 -13 -4 -6 -1 -18 4 -6 12 -13 8 1');
        if(part==='flowers'){
          oval(r<.5?'#fffbe7':'#ffaf76',-2,-15,5);oval('#f8bb39',-2,-15,2);
        }
      }
    });
    // One continuous backing prevents subpixel cracks between tile edges.
    rect(deep,0,ground,w,h-ground);
    for(let row=0;row*25<h-ground;row++){
      layer('body',(part,r,p,step,i)=>{
        // Neighbours share a jittered joint, keeping the band continuous.
        const joint=j=>(noise(j+row*317,seed)-.5)*step*.48;
        const left=joint(i)-step/2+1,width=step/2+joint(i+1)-left-1;
        c.translate(left,10+row*25);
        c.scale(width/50,1);
        if(part==='soil'){
          rect(stone,-1,0,54,26);
          oval('#40223566',13+r*24,13,4+r*8,3+r*4);
          oval('#fff1ad40',12+r*24,10,3+r*4,1.5);
          oval('#40223555',9,20,4,2);
          if(!row&&r>.5)path('#61382e','M11 2 H20 L25 13 39 19 24 16 21 24 18 13');
        }else{
          c.beginPath();c.roundRect(0,0,50,24,part==='basalt'||part==='fissured'?7:3);
          c.fillStyle=stone;c.fill();
          rect('#ffffff30',6,3,9+20*r,2);
          if(part==='sandstone')rect('#ffcc823f',1,13,48,4);
          else if(part==='slate')path('#acf3ff40','M10 1 H19 L6 22 H0');
          else if(part==='fissured'){
            path('#'+p[7]+(row?'38':'83'),'M8 1 L18 8 26 7 39 16 46 16 40 19 25 10 19 12 21 24 16 15 16 10');
          }else path('#90cfff55','M29 7 L37 4 35 14 27 19');
        }
      },row);
    }
    const shade=c.createLinearGradient(0,ground+10,0,h);
    shade.addColorStop(0,'#1b0a2360');shade.addColorStop(.25,'#1b0a2312');shade.addColorStop(1,'#10092295');
    rect(shade,0,ground+10,w,h-ground-10);
    if(!hidden.surface){
      rect(lip,0,ground,w,15);rect(cap,0,ground,w,6);
      layer('surface',(part,r,p)=>{
        if(part==='crust'){
          path(cap,'M-13 1 H13 L10 9 6 16 -3 12 -8 15 -13 8');
          path('#'+p[7]+'9c','M-9 5 L-3 7 2 5 8 9 4 10 2 7 -4 9');
          return;
        }
        if(part==='snow'||part==='sod'){
          oval(lip,0,13,10,5+7*r);oval(cap,0,5,10,4+4*r);
          if(part==='snow')path(lip,'M4 13 L8 34 12 13');
        }else if(part==='moss'){
          path(lip,'M-12 11 L-6 27 0 17 6 30 12 12');
          oval(cap,1,5,12,5);
        }else oval(cap,0,6,14,2+2*r);
        rect('#ffffff85',-8,1,4+14*r,2);
      });
    }
  }
  return {draw};
})();
