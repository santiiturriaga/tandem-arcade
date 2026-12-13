'use strict';
// CHIMPILLION — original pixel lettering. Draw once at sprite resolution, then
// let the host choose a scale. All distances below are whole sprite pixels.
(function () {
  'use strict';
  const W = 258, H = 49;
  let plate;
  const flares=[];
  const stars = [[29,12,0.25], [119,5,2], [201,10,3.65], [83,6,5.5], [228,13,7.2]];

  function makePlate() {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const pixels = new Array(W*H);
    const ink = '#301529';
    function dot(x,y,c) {
      if (x>=0 && x<W && y>=0 && y<H) pixels[y*W+x] = c;
    }
    function rim(x,y,r,c) {
      for (let dy=-r; dy<=r; dy++) {
        const d=r-(Math.abs(dy)===r ? 1 : 0);
        for (let dx=-d; dx<=d; dx++) dot(x+dx,y+dy,c);
      }
    }
    // A pair of layered leaf fans, with a second colour plane bottom left
    // of each central rib. Leaf points are vertices on the pixel grid.
    function frond(right) {
      const edge='#143533', shade='#106240', mid='#139a42',
        green='#47c535', lime='#99e832', light='#ddfb61';
      const fx=x=>right ? W-1-x : x;
      const fy=y=>right ? y-1 : y;
      function poly(c,ps,r=0) {
        const knots=[];
        for (let y=0; y<H; ++y) {
          knots.length=0;
          for (let i=0,j=ps.length-2; i<ps.length; j=i,i+=2) {
            if ((ps[i+1]>y)===(ps[j+1]>y)) continue;
            knots.push(Math.round(ps[i]+(ps[j]-ps[i])*(y+.5-ps[i+1])/(ps[j+1]-ps[i+1])));
          }
          knots.sort((a,b)=>a-b);
          for(let i=0; i<knots.length; i+=2) {
            for(let x=knots[i]; x<knots[i+1]; x++) {
              if (r) rim(fx(x),fy(y),r,c);
              else dot(fx(x),fy(y),c);
            }
          }
        }
      }
      function leaf(ps,c) {poly(edge,ps,2);poly(c,ps);}
      leaf([27,25,20,20,16,14,15,7,13,3,19,4,24,7,26,11,27,8,31,14,31,23],green);
      poly(mid,[15,5,22,10,27,17,28,23,21,21,17,15]);
      poly(lime,[14,4,19,4,23,7,26,12,21,9]);
      poly(light,[18,5,21,6,23,8,21,8]);
      leaf([25,32,19,31,14,28,11,25,14,25,8,22,5,16,2,12,8,12,14,13,21,17,25,21],green);
      poly(mid,[4,14,13,17,19,21,24,28,26,32,19,31,14,28,11,25,14,25,8,22]);
      poly(shade,[15,21,19,23,25,29,24,32,19,30]);
      poly(lime,[2,12,10,12,15,14,21,18,20,20,14,17,8,15]);
      poly(light,[5,12,11,12,15,14,12,14,8,13]);
      poly(lime,[8,20,10,19,16,22,13,22]);
      leaf([25,29,20,26,14,26,9,28,5,32,4,35,11,34,10,36,16,36,22,34,26,31],mid);
      poly(green,[24,29,17,26,12,27,7,30,4,35,11,31,18,30]);
      poly(lime,[17,26,13,26,9,28,6,31,12,29,19,28]);
      poly(shade,[23,30,16,34,12,35,17,36,24,33]);
      poly(light,[11,28,13,27,16,27,14,28]);
      leaf([25,32,20,33,16,36,15,41,20,40,25,36],mid);
      poly(green,[23,33,20,33,16,36,15,41,18,37]);
      poly(lime,[20,34,17,35,16,38,18,36]);
    }
    frond(false);
    frond(true);

    // Each letter has its own cap height, baseline and lean. The cuts in
    // the bowls and serifs are drawn in local coordinates before the arc.
    const letters = [
      // glyph, left, width, height, top centre, slant, rise from left to right
      ['C',22,21,27,12, 3,-3],
      ['H',45,19,24,10, 2,-2],
      ['I',66,12,24, 8, 2,-1],
      ['M',80,25,26, 5, 1,-1],
      ['P',107,19,25,5, 0,-1],
      ['I',128,12,24,5, 0, 0],
      ['L',142,16,25,5, 0, 1],
      ['L',160,16,24,7,-1, 1],
      ['I',178,12,24,8,-2, 1],
      ['O',192,20,25,9,-2, 2],
      ['N',214,22,27,12,-3,3]
    ];
    const faces=[];
    for (const [ch,ox,w,h,oy,lean,rise] of letters) {
      const on=(x,y)=>{
        if(x<0 || y<0 || x>=w || y>=h) return false;
        const dx=Math.min(x,w-1-x), dy=Math.min(y,h-1-y);
        const rad=[5,3,2,1,1][dy] || 0;
        switch (ch) {
          case 'C':
            return dx>=rad && (dy<7 || x<8+(dy===7?1:0) ||
              dy<10 && x>=14 && (dy<9 || x>14 && x<20));
          case 'H': return (dx>0 || dy>0) && (dx<7 || y>=9 && y<16);
          case 'I': return (dx>0 || dy>0) && (dx>=2 || dy<5 && (dx>0 || dy<4));
          case 'M': {
            const d=Math.abs(x-12);
            return (dx>0 || dy>0) && (dx<7 || (d>=Math.floor((9-y)/2) && y<17-1.55*d));
          }
          case 'P': {
            const corner=[4,2,1,1][Math.min(y,16-y)] || 0;
            return (x>0 || dy>0) && (x<7 || y<=16 && x<w-corner &&
              !(y>=6 && y<=10 && x<12 && !(x===11 && (y===6 || y===10))));
          }
          case 'L': return (dx>0 || dy>0) && (x<8 && (x!==7 || y>0) || y>=h-7 && (x!==w-1 || y>h-7));
          case 'O': return dx>=rad && (dx<7 || dy<6 || dy===6 && dx===7);
          case 'N': return (dx>0 || dy>0) && (dx<7 || Math.abs(x-10.5-(y-13)*.43)<4);
        }
      };
      for (let y=0; y<h; ++y) for (let x=0; x<w; ++x) {
        if (!on(x,y)) continue;
        // Two successive shears preserve a filled pixel grid at every tilt.
        const px=ox+x+Math.round(lean*(y/(h-1)-.5));
        const py=oy+y+Math.round(rise*((px-ox)/(w-1)-.5));
        const l=!on(x-1,y), r=!on(x+1,y), b=!on(x,y+1), a=!on(x,y-1);
        const lift= Math.floor(4*x/w);
        const z=y+lift+(x>11 && y<10 ? -1:0);
        let c=z<6?'#ffed57':z<13?'#ffdb23':z<21?'#ffc21b':'#ffa516';
        if (!on(x+2,y) && !on(x+2,y+1)) c=z<15?'#ffbc13':'#ff9913';
        if (!on(x,y+2)) c='#ff8c10';
        if (r || b) c=b?'#ee5c0e':'#ff850b';
        if (l && !b) c=z<13?'#fff583':'#ffdc32';
        if (a) c=y<2?'#fffdd6':'#fff579';
        if (a && l) c='#fffce0';
        if (y===1 && x<Math.min(6,w-3) && on(x,y-1)) c='#fff9a2';
        if (x===2 && y<5 && y>1 && on(2,1)) c='#fff7a1';
        if (ch==='C' || ch==='O' || ch==='P') {
          if (x+y===5 && x>0 || x+y===6 && x>1 && x<5) c='#fffde2';
          if (y===2 && x>=5 && x<8 || y===4 && x===3) c='#fff9a6';
        }
        if (ch==='I' || ch==='H' || ch==='L' || ch==='N' || ch==='M') {
          if (x===1 && y>0 && y<4 || y===1 && x>0 && x<4) c='#fffde1';
          if (y===2 && x===2 || x===1 && y===5) c='#fffbb4';
          if (ch==='H' && x===13 && y===2 || ch==='M' && x===18 && y===2) c='#fffbe0';
          if (ch==='L' && (x===9 || x===10) && y===h-7) c='#fffccb';
        }
        if (x===2 && (y===8 && 'COP'.includes(ch) || y===7 && 'MHN'.includes(ch))) c='#fff6a4';
        faces.push([px,py,c,l,r,b]);
      }
    }
    // A solid, stepped keyline follows the entire block, including the
    // lower faces of the extrusion. It keeps the lettering clear on foliage.
    for(const [x,y] of faces) {
      rim(x,y,3,ink);
      rim(x,y+2,3,ink);
      rim(x,y+4,3,ink);
    }
    // Close single-pixel holes in the keyline at the counters.
    for (let p=W; p<pixels.length-W; ++p) {
      if (!pixels[p] && (pixels[p-1]===ink && pixels[p+1]===ink || pixels[p-W]===ink && pixels[p+W]===ink)) pixels[p]=ink;
    }
    for(let i=4; i>0; --i) {
      for(const [x,y,,l,r,b] of faces) {
        dot(x,y+i, i===4?'#74212a':i===1?'#9e291d':r?'#972421':l?'#ea5418':b?'#c03e1b':'#a32b1b');
      }
    }
    for(const [x,y,c] of faces) dot(x,y,c);

    // Write adjacent pixels of the same shade together, with no vector AA.
    for (let y=0; y<H; ++y) for (let x=0; x<W; ) {
      const c=pixels[y*W+x], start=x++;
      while (x<W && pixels[y*W+x]===c) ++x;
      if (c) {
        ctx.fillStyle=c;
        ctx.fillRect(start,y,x-start,1);
      }
    }
    return canvas;
  }

  function getFlare(s) {
    if (!flares[s]) {
      const canvas=document.createElement('canvas');
      canvas.width=9;
      canvas.height=11;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#fff79a';
      if (s>=3) ctx.fillRect(3,4,3,3);
      ctx.fillStyle='#fffef1';
      ctx.fillRect(4-s,5,2*s+1,1);
      ctx.fillRect(4,4-s,1,2*s+3);
      flares[s]=canvas;
    }
    return flares[s];
  }

  window.drawLogo = function (ctx,x,y,width,t=0) {
    if (!plate) plate=makePlate();
    const k=width/W;
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.translate(x-width/2,y-k*H/2);
    ctx.scale(k,k);
    // One transparent row above and below the visible 258 × 47 mark.
    ctx.drawImage(plate,0,1);
    for (const [sx,sy,offset] of stars) {
      const d=Math.abs((t-offset+13.5)%9-4.5);
      if (d>.34) continue;
      const s=d<.075?4:d<.14?3:d<.2?2:d<.27?1:0;
      ctx.drawImage(getFlare(s),sx-4,sy-4);
    }
    ctx.restore();
  };
})();
