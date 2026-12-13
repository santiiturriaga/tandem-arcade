'use strict';
/* Chimpillion – a tiny acrobat. All artwork is drawn on an integer grid. */
(function (root) {
  'use strict';
  // The scratch surface includes a gutter for the foot kicks and swinging scarf.
  const W = 84, H = 74, PADX = 8, PADY = 5;
  const buffer = document.createElement('canvas');
  buffer.width = W;
  buffer.height = H;
  const scratch = buffer.getContext('2d');
  const sheet = scratch.createImageData(W, H);
  const pixels = new Uint32Array(sheet.data.buffer);
  const palette = {
    k:'271729', d:'422031', v:'612f36', b:'884031', c:'ad542f', f:'d37636', l:'f7a54d',
    e:'a74a3c', j:'d7724a', t:'f49b61', p:'ffbf78', q:'ffda94', h:'ffecaf',
    i:'1e1628', w:'fffbe5', u:'fffffa', a:'ff8b6e', n:'ff6866', y:'d13a4b',
    m:'771f38', r:'ae1f37', s:'e83035', z:'ff5530', o:'ff9150',
    G:'ffcf13', Y:'ffeb36', F:'fff784', A:'ff9a05', B:'d26311', C:'90401e',
    T:'9ffcf4', D:'37b9db'
  };
  for (const key in palette) {
    const rgb = parseInt(palette[key], 16);
    palette[key] = (0xff000000 | ((rgb & 255) << 16) | (rgb & 65280) | (rgb >>> 16)) >>> 0;
  }
  const redScarf={m:palette.m,r:palette.r,s:palette.s,z:palette.z,o:palette.o};
  const aquaScarf={m:0xff473321,r:0xff76570a,s:0xffad8e08,z:0xffd6bf23,o:0xfffff484};
  let ox, oy;
  function origin(x=0,y=0) { ox=PADX+x; oy=PADY+y; }
  function box(c,x,y,w=1,h=1) {
    const color=palette[c];
    let n=(oy+y)*W+ox+x;
    for (let i=0; i<h; i++,n+=W) pixels.fill(color,n,n+w);
  }
  function oval(c,x,y,rx,ry=rx) {
    for (let j=-ry; j<=ry; j++) {
      const r=Math.floor((rx+.34)*Math.sqrt(1-(j/(ry+.35))**2));
      box(c,x-r,y+j,2*r+1);
    }
  }
  function stroke(c,r,...p) {
    for(let i=2;i<p.length;i+=2) {
      const x=p[i-2], y=p[i-1], dx=p[i]-x, dy=p[i+1]-y;
      const n=Math.max(Math.abs(dx),Math.abs(dy),1);
      for(let k=0;k<=n;k++) {
        const a=x+Math.round(dx*k/n), b=y+Math.round(dy*k/n);
        if (r) oval(c,a,b,r); else box(c,a,b);
      }
    }
  }
  function tile(x,y,rows,flip=false) {
    for(let row=0; row<rows.length; row++) {
      const s=rows[row];
      for(let i=0;i<s.length;i++) if(s[i]!=='.') box(s[i],x+(flip?s.length-1-i:i),y+row);
    }
  }
  // One long, tapering fruit. The middle highlight and amber underside
  // follow separate curves so the silhouette also reads as a tiny HUD icon.
  const banana = [
    '............kkk.....',
    '...........kcbkk....',
    '...........kfckk....',
    '............kYGkk...',
    '............kFYAk...',
    '............kFYGkk..',
    '............kuYGkk..',
    '...........kFuYGAk..',
    '...........kuFYGAk..',
    '..........kFuYYGAk..',
    '.........kFuFYGAkk..',
    '........kFuFYGGAk...',
    '......kkFuuYGGAkk...',
    '.kkkkkFFuFYYGAkk....',
    'kcckFuuFFYYGAkk.....',
    'kbbkYYYYGGAAkk......',
    '.kkkGGGGAABkk.......',
    '....kAABBkk.........',
    '.....kkkk...........',
    '....................'
  ];
  function glint(x,y,phase) {
    if (phase<0 || phase>5) return;
    const radius=[0,1,2,2,1,0][phase];
    box('F',x-radius,y,2*radius+1);
    box('F',x,y-radius,1,2*radius+1);
    box('u',x,y);
    if (radius===2) box('w',x-1,y,3);
  }
  function paint(ctx,x,y,w,h,sx,sy,sw,sh) {
    scratch.putImageData(sheet,0,0);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(buffer,sx,sy,sw,sh,x,y,w,h);
    ctx.restore();
  }
  function drawBanana(ctx,x,y,size,t=0) {
    if (size<=0) return;
    pixels.fill(0);
    origin();
    tile(1,1,banana);
    glint(10,7,Math.floor(t*15+7)%42);
    paint(ctx,x-size/2,y-size/2,size,size,PADX,PADY,20,20);
  }
  const grip = [
    '...kkkkkkkk.',
    '..kqhppppptk',
    '.kkptttttjek',
    '.kpjekkkkkk.',
    'kqpjjppppptk',
    'kptjtjtjjjek',
    'kptjkjkkkkk.',
    '.ktjejppptk.',
    '.kjtjttjjek.',
    '..kkkkkkk...'
  ];
  const palm = [
    '...kkkkk....',
    '..kqptptk...',
    '.kqpjtjtjk..',
    '.kptjtjtjk..',
    'kkjjejejekk.',
    'kpkkkekkttk.',
    'kqppppptjtk.',
    '.kqptttjjk..',
    '..kjjeekk...',
    '...kkkk.....'
  ];
  const sole = [
    '.....kkk.....',
    '..kkkqppk....',
    '.kqpkkqptkkk.',
    'kptpkptjjkqpk',
    'kppjkjttjtptk',
    '.kejjptptjjek',
    '.kjptpqqtjjk.',
    '..kjpqqptjk..',
    '..kepttppjk..',
    '...kjtpppjk..',
    '...kejtptjk..',
    '....kkjjek...',
    '......kkk....'
  ];
  // Articulated limb, dark silhouette, reflected light and top fur ridge.
  function limb(p,r) {
    stroke('k',r+1,...p);
    stroke('d',r,...p);
    const raised=p.map((v,i)=>i%2?v-1:v);
    stroke('b',r-1,...raised);
    const lit=raised.map((v,i)=>i%2?v-1:v-1);
    stroke('c',Math.max(0,r-2),...lit);
  }
  function scarf(t,fall) {
    // Each strand moves more freely toward its end.
    function strand(x,y,art,phase) {
      for (let i=0;i<art[0].length;i++) {
        const reach=1-i/art[0].length;
        const shift=Math.round(reach*(2*Math.sin(t*5+i*.18+phase)-(fall?7:0)));
        for (let j=0;j<art.length;j++) {
          const ink=art[j][i];
          if (ink && ink!=='.') box(ink,x+i,y+j+shift);
        }
      }
    }
    strand(2,36,[
      '.............kkkkk.',
      '.........kkkkzzzzkk',
      '........kzzzzssssrk',
      '.....kkksoossrrrmk.',
      '....kzzoossrrmmmk..',
      '...kssssrrmmmkkk...',
      '..krrrmmmmkkk......',
      '..kkkkkkkk.........'
    ],.6);
    strand(-1,30,[
      '......kkkkkk...........',
      '...kkkzzzzzzkk.........',
      '.kkzooooozzzzzkk.......',
      'kzzzzssssssssszzkk.....',
      '.ksssssrrrrrssssszkk...',
      '..ksrrrmmmmrrrsssszkkk.',
      '...krrmmkkmmrrrsssssskk',
      '....kmmk..kkmmrrrsssrkk',
      '....kkk.....kkmmrrrmmk.',
      '..............kkkkkkk..'
    ],0);
    oval('k',30,37,13,6);
    oval('m',30,37,12,5);
    oval('r',30,37,11,4);
    stroke('s',1,22,37,28,40,33,40,39,38);
    stroke('z',0,25,39,31,41,37,39);
    box('o',32,41,3);
    oval('k',20,38,4);
    oval('r',20,38,3);
    oval('z',19,37,2);
    box('o',18,36,2);
    box('s',19,38,3);
    box('o',18,37);
    box('z',21,39);
  }
  function torso() {
    oval('k',30,45,12,11);
    oval('d',30,45,11,10);
    oval('v',30,44,11,9);
    oval('b',28,44,9,8);
    stroke('c',1,21,46,22,43,25,41);
    oval('v',31,47,8,7);
    oval('j',31,46,7,7);
    oval('t',31,46,7,6);
    oval('p',31,45,6,5);
    oval('q',33,45,4,3);
    box('t',31,49,2);
    box('j',32,48);
    box('c',20,47,2);
    box('f',22,43,2);
    box('f',21,44);
    box('d',39,49,2);
  }
  function ear(x,y,f) {
    tile(x,y,[
      '....kkkkkk...',
      '..kkccccbkk..',
      '.kcfllffcbkk.',
      '.kfjtpppjcbk.',
      'kfjpppjjjtvk.',
      'kcptjevvetvk.',
      'kcptedjjjevk.',
      'kbptjvjttevk.',
      'kbjttjppjtbk.',
      '.kvjttttjvbk.',
      '.kdbejeevdk..',
      '..kkdvvdkk...',
      '....kkkk.....'
    ],f);
  }
  // Separate eyelids keep the face lively while the silhouette stays crisp.
  function eye(x,y,shut,worry) {
    if(shut) {
      stroke('v',1,x-3,y+1,x-1,y-1,x+1,y-1,x+3,y+1);
      stroke('i',0,x-3,y,x-1,y-2,x+1,y-2,x+3,y);
      return;
    }
    tile(x-4,y-4,[
      '..vvvvv..',
      '.vwwiiiv.',
      'vwwuuiiiv',
      'wwwuuiiiw',
      'wwwiiiiiw',
      'wwwiiiuiw',
      'hwwiiiiih',
      '.hwiivbi.',
      '..hhvvv..'
    ],worry && x>30);
  }
  function face(t,pose,bite) {
    const panic=pose==='nervous',relief=pose==='phew';
    const tense=pose==='miss'||panic, wow=pose==='drop', happy=pose==='cheer';
    const blink=t%4.9>4.75 || (t+1.1)%7.3>7.19;
    ear(7,19,false);
    ear(42,17,true);
    // Crown and angled curls.
    oval('k',30,23,18,16);
    oval('k',31,28,16,12);
    oval('d',30,23,17,15);
    oval('v',30,22,17,14);
    oval('b',29,21,16,13);
    oval('c',27,17,12,8);
    oval('f',25,16,10,6);
    tile(21,4,[
      '.............kkkkkkk...',
      '...........kkcfffck....',
      '.....kkkkkkcffccbk.....',
      '....kcfllffccbbvvk.....',
      '..kkflllfccbbbbvvbkk...',
      '.kcfllffcccbbvvvbcbbk..',
      'kcfffccbbbvvvbbbcfcbvk.',
      'kffccbbbvvvbbbbbccbbvk.',
      '.ccbbvvvbbbbbvvvbbbvv..',
      '...bvvcbbvvvvdvvvvvv...',
      '......vvvvdvvv.........'
    ]);
    box('l',26,8,3);
    box('l',34,6,2);
    // Sideburns.
    tile(11,25,[
      '..kvbbc..',
      '.kkvbbbc.',
      'kkvbccbb.',
      'kbbbfbbb.',
      '.kbdvbbb.',
      '..kdbbbb.',
      '.kkvbbcb.',
      '..kkdvbb.',
      '...kkdvv.',
      '.....kkd.',
      '.......kk'
    ]);
    tile(43,23,[
      'bbvk....',
      'bbvk....',
      'bbvvk...',
      'bbvvkk..',
      'bbvvvk..',
      'bvvddkk.',
      'bvdvkk..',
      'vvvdk...',
      'vvdk....',
      'vdk.....'
    ]);
    // Heart-shaped tan mask, darker at the edge of the fur.
    oval('v',23,22,9,10);
    oval('v',38,21,9,10);
    oval('j',23,22,8,9);
    oval('j',38,21,8,9);
    oval('t',23,22,8,8);
    oval('t',38,21,8,8);
    oval('p',24,22,7,8);
    oval('p',38,21,7,8);
    oval('q',24,21,6,6);
    oval('q',38,20,6,6);
    box('p',29,20,4,6);
    if(tense || wow) {
      stroke('v',0,20,17,24,16,26,14);
      stroke('v',0,35,13,37,15,41,16);
      box('v',23,15,3);
      box('v',35,14,3);
    } else {
      stroke('v',0,19,18,21,16,25,16);
      box('v',21,15,4);
      stroke('v',0,36,15,39,14,42,16);
      box('v',36,14,4);
    }
    // Muzzle, blush and button nose.
    oval('d',31,31,14,8);
    oval('j',31,31,13,7);
    oval('t',31,30,13,7);
    oval('p',31,30,13,6);
    oval('q',32,30,12,6);
    oval('p',31,26,7,2);
    oval('q',32,26,5,2);
    if(relief){
      for(const [x,y] of [[24,22],[38,21]]){
        stroke('v',1,x-3,y-1,x-1,y+1,x+1,y+1,x+3,y-1);
        stroke('i',0,x-3,y,x-1,y+2,x+1,y+2,x+3,y);
      }
    }else if(panic){
      for(const [x,y] of [[24,22],[38,21]]){
        oval('v',x,y,5,5);oval('w',x,y,4,4);
        const px=x+Math.round(Math.sin(t*18));
        oval('i',px,y+1,2,3);box('u',px-1,y-1,2);
      }
    }else{
      eye(24,22,blink||happy,tense||wow);
      eye(38,21,blink||happy,tense||wow);
    }
    oval('a',20,28,3,1); box('n',19,28,2);
    oval('a',43,27,3,1); box('n',43,27,2);
    if(happy) { box('n',21,29,2); box('n',41,28,2); }
    box('e',29,26,2,2); box('v',29,26,2); box('v',30,27);
    box('e',33,26,2,2); box('v',33,26,2); box('v',33,27);
    if(panic){
      if(bite>.62){
        oval('v',33,33,5,3);oval('i',33,33,4,2);box('w',30,31,6);
        box('n',31,34,4);
      }else{
        tile(25,30,['..kkkkkkkkkk..','.kwwhwwhwwhwk.','kwwwlwwlwwlwwk','kllllllllllllk','.kkkkkkkkkkkk.']);
      }
      const slide=Math.floor((t*5)%7);
      tile(45,10+slide,['..k..','.kTk.','kTwTk','kTTDk','.kDk.','..k..']);
      for(const s of [-1,1]){
        const v=s<0?9:52;
        stroke('k',0,v,11,v+s*2,8,v+s*3,10,v+s*5,7);
        stroke('Y',0,v,10,v+s*2,7,v+s*3,9,v+s*5,6);
      }
    }else if(relief){
      oval('v',35,32,3,2);oval('i',36,32,2,1);
      stroke('e',0,26,31,28,33,32,33);
      tile(43,15,['..w.','.wwT','.wTT','TTTD','.DD.']);
    }else if(tense) {
      stroke('e',1,27,34,30,31,34,31,37,34);
      stroke('k',0,26,34,30,31,34,31,38,34);
      box('k',30,31,5);
      box('h',31,34,3);
      tile(40,23,['..w.','.wwT','.wTT','TTTD','.DD.']);
    } else if(wow) {
      oval('v',32,32,4,3); oval('i',32,32,3,3);
      box('y',30,33,5); box('n',31,33,3);
    } else {
      tile(22,28,[
        '..................vv.',
        'vvv...........vvvvv..',
        '.vvvvvvvvvvvvvwwiv...',
        '..viwwwwwwwwwwhiv....',
        '...viihhhhhhhiiiv....',
        '....viimmmmmiiiv.....',
        '.....vymnnnnmyv......',
        '......vynaanvv.......',
        '.......vvvvv.........'
      ]);
    }
  }
  function chimpGrip(x,y,h,t,pose='idle') {
    return {x:x-14.5*h/64,y:y-27.5*h/64};
  }
  function drawChimp(ctx,x,y,h,t=0,pose='idle',elapsed=0,seat=0) {
    if(h<=0) return;
    pixels.fill(0);
    const sin=Math.sin, round=Math.round;
    const cheer=pose==='cheer', miss=pose==='miss', drop=pose==='drop';
    const panic=pose==='nervous',relief=pose==='phew',rise=pose==='rise';
    const sway=sin(2.3*t), wave=sin(4.6*t+.7), kick=sin(3.9*t+.4);
    // Three progressively quicker nibbles. The left hand never releases its grip.
    const bites=[.84,2.54,3.96,4.72];
    const bite=panic?Math.max(...bites.map(at=>Math.max(0,1-Math.abs(at-elapsed)*2.8))):0;
    const reach=1-(1-bite)**3;
    const jitter=panic?round(sin(elapsed*47)*1.4):0;
    const bounce=cheer ? round(-2-2*sin(t*10)) : miss?2:drop?-2:rise?2:relief?round(2*Math.min(1,elapsed*2)):panic?round(sin(elapsed*23)):round(wave*.7);
    const dx=panic?jitter:round((miss?1:3)*sway), dy=bounce;
    const headX=2+round(dx*.67), headY=round(dy*.65)+(miss?1:0);
    const hx=panic?round(60+1.8*jitter*(1-reach)-12*reach):54+round(dx*.7)+(cheer?1:miss?-2:0);
    const hy=panic?round(43+sin(elapsed*43)*1.6*(1-reach)+3*reach):Math.max(18,(cheer?23:drop?24:miss||relief||rise?43:36)+dy+round(kick*(cheer?2:1)));
    const lx=12+dx+round(4*sin(t*2.3-.9));
    const ly=(drop?46:cheer?50:miss?55:53)+dy+round((miss?1:3)*kick);
    const rx=44+dx+round(4*sin(t*2.3-.9));
    const ry=(drop?49:cheer?52:miss?54:55)+dy-round(1.5*kick);
    origin();
    limb([18,6,10+dx,11,4+dx,17+dy,2+dx,22+dy,3+dx,26+dy,8+dx,31+dy,21+dx,37+dy],3);
    stroke('f',0,16,5,9+dx,9,2+dx,16+dy,dx,21+dy);
    stroke('l',0,9+dx,9,6+dx,12+dy);
    box('f',dx,23+dy,1,2);
    box('b',3+dx,19+dy,2);
    box('v',4+dx,20+dy,2);
    box('c',1+dx,26+dy,2);
    box('f',2+dx,27+dy,2);
    tile(13,0,grip);
    limb([38+dx,38+dy,46+dx,(cheer||drop?35:43)+dy,hx,hy],3);
    if(!cheer && !drop) {
      stroke('f',0,43+dx,39+dy,46+dx,40+dy,hx-2,hy-1);
      box('c',46+dx,43+dy,2);
    }
    limb([26+dx,49+dy,20+dx,50+dy,lx,ly],4);
    stroke('f',0,lx-1,ly-3,17+dx,47+dy,20+dx,47+dy);
    box('c',18+dx,50+dy,2);
    limb([35+dx,49+dy,38+dx,Math.min(ry,54+dy),rx,ry],4);
    stroke('c',1,37+dx,51+dy,rx-1,ry-2);
    origin(dx,dy);
    torso();
    if(seat===1)Object.assign(palette,aquaScarf);
    scarf(t,drop);
    if(seat===1)Object.assign(palette,redScarf);
    origin(headX,headY);
    face(t,pose,reach);
    origin();
    tile(lx-7,ly-7,sole);
    tile(rx-5,ry-6,sole,true);
    if(panic){
      // The edible tip is on the left, at the mouth. Each bite shortens it.
      const eaten=bites.filter(at=>elapsed>at+.04).length;
      const edge=hx-12;
      const top=hy-14+eaten;
      stroke('k',3,edge+1,top+1,edge+3,top+6,hx-3,hy-1,hx+5,hy+1);
      stroke('G',2,edge+1,top+1,edge+3,top+6,hx-3,hy-1,hx+5,hy+1);
      stroke('F',1,edge+2,top+1,edge+4,top+6,hx-2,hy-1);
      tile(edge-2,top-3,eaten?['.kk..kk','khwkkhk','kwhhhhk','khhqqqk','kqppppk']:['..kkk..','.kwhhk.','kwhhhhk','khhqqqk','kqppppk']);
      tile(edge-5,top+3,['...kkk...','..kYYGk..','.kGYkkGk.','kGGk..kk.','kkk......']);
      for(const at of bites){
        const f=(elapsed-at)/.32;
        if(f>0&&f<1)for(let i=0;i<3;i++)box(i?'F':'Y',round(33+f*(i*6-7)),round(33+15*f*f+i*2),2);
      }
    }else tile(hx-2,hy-18,banana);
    tile(hx-5,hy-4,palm);
    if(!panic)glint(hx+6,hy-13,Math.floor(t*14)%(cheer?11:42));
    if(relief){
      const puff=Math.min(1,elapsed*1.6);
      for(let i=0;i<3&&puff<1;i++){
        const px=round(43+puff*17+i*3),py=round(32-i*3-5*puff);
        oval('T',px,py,1+round(2*sin(puff*Math.PI)));oval('w',px,py,round(2*sin(puff*Math.PI)));
      }
    }
    if(cheer) glint(hx+12,hy-1,Math.floor(t*16+2)%13);
    const s=h/64;
    paint(ctx,x-(34+PADX)*s,y-(32+PADY)*s,W*s,H*s,0,0,W,H);
  }
  Object.assign(root,{ drawChimp, chimpGrip, drawBanana });
})(globalThis);
