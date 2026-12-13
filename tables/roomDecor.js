import { PI, noise, oval, path, radial, surface } from '../mystery/world/noirKit.js'

// Paint the ironwork and masonry into an atlas so distant streets can have
// recessed sash windows on all four sides without thousands of extra meshes.
export function limestone(k, tint) {
  const {rnd,choose}=k
  return k.unlit(surface(384,768,(c,w,h)=>{
    const rect=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)}
    rect(0,0,w,h,tint)
    for(let i=0;i<48;i++){
      rect(0,i*16,w,1,'#68444422')
      for(let j=0;j<7;j++)rect(j*64+i%2*32,i*16,1,16,'#68444422')
    }
    for(let y=0;y<h;y+=128){
      rect(0,y,w,12,'#69384755')
      rect(0,y,w,4,'#ffe2c8')
      for(let i=0;i<5;i++){
        const x=14+i*76
        rect(x-5,y+15,60,93,'#ffe6c485')
        rect(x,y+18,50,91,'#513842')
        const lit=rnd()>.48
        rect(x+4,y+23,42,80,lit?choose(['#ffdb99','#ffb769','#fff1c1']):choose(['#52516a','#635766','#3c4152']))
        rect(x+23,y+22,3,81,'#71565b')
        for(const j of [46,73])rect(x+4,y+j,42,2,'#71565b')
        rect(x+4,y+22,42,4+rnd()*36,'#382f435d')
        rect(x-6,y+106,62,5,'#ffe3c4')
        rect(x-4,y+111,61,4,'#57313d44')
        if(y%384===0){
          for(let n=0;n<10;n++)rect(x-4+n*6,y+81,2,26,'#403441')
          rect(x-6,y+81,63,3,'#403441')
          rect(x-6,y+100,63,2,'#403441')
        }
      }
    }
    noise(c,w,h,rnd,16)
  }))
}

export function brasserie(k,sign){
  const {rnd,choose}=k
  return k.unlit(surface(256,448,(c,w,h)=>{
    const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)}
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#382937');g.addColorStop(.55,'#ab5b39');g.addColorStop(1,'#241d29')
    rect(0,0,w,h,g)
    for(let y=192;y<370;y+=60){
      rect(0,y,w,8,'#351e1c')
      rect(0,y,w,2,'#d6a259')
      for(let i=0;i<15;i++){
        if(rnd()<.2)continue
        const x=i*17,h=16+rnd()*17,col=choose(['#412530','#4c4129','#70302a','#1f3734'])
        rect(x,y-h,12,h,col);rect(x+4,y-h-10,4,12,col)
        rect(x+1,y-15,10,10,choose(['#d59957','#edd6ad','#9c5737']))
        rect(x+2,y-h,1,h,'#ffffff44')
      }
    }
    for(const x of [47,209]){
      rect(x,0,3,106,'#29202a')
      radial(c,x,105,78,[[0,'#ffd77b'],[1,'#ff982000']])
      oval(c,x,106,15,21,'#fff3bd')
      oval(c,x,89,10,5,'#654022')
    }
    rect(0,357,w,91,'#302329');rect(0,357,w,8,'#dfa252')
    for(let x=-200;x<400;x+=95)path(c,[[x,0],[x+32,0],[x-150,h],[x-182,h]],'#ffd9b514')
    if(sign){
      rect(0,151,w,132,'#173131ee')
      for(const y of [160,274])rect(0,y,w,2,'#dbb973')
      c.textAlign='center';c.fillStyle='#ffe1a1';c.font='italic bold 55px Georgia'
      c.fillText('Café',128,221);c.font='17px Georgia';c.fillText('D E S   A R T S',128,253)
    }
    noise(c,w,h,rnd,14)
  }))
}

// A wide continuous view behind all three doors. Keep the trees well behind
// the mullions so the foreground frames move across the garden in orbit.
export function lawn(k){
  const {rnd,choose}=k
  const art=k.unlit(surface(1536,640,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [t,v] of [[0,'#81b5d6'],[.54,'#fff6cc'],[.55,'#a2b858'],[1,'#567333']])g.addColorStop(t,v)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<17;i++)oval(c,rnd()*w,20+rnd()*180,90+rnd()*125,8+rnd()*27,'#fff4d64a')
    c.fillStyle='#9aa85c';c.fillRect(0,284,w,78)
    for(let i=0;i<48;i++){
      const x=rnd()*w,y=210+rnd()*94,r=43+rnd()*93
      path(c,[[x-6,368],[x+3,y],[x+11,368]],'#584630')
      for(let j=0;j<67;j++){
        const a=rnd()*PI*2,b=Math.sqrt(rnd())*r,u=x+b*Math.cos(a),v=y+.73*b*Math.sin(a)-j*.94
        const col=j<30?'#325242':choose(['#426a44','#688642','#869839','#4a7039'])
        oval(c,u,v,23,18,col)
        for(let l=0;l<20;l++)oval(c,u+rnd()*50-25,v+rnd()*38-24,2,1.4,l%3?col:'#d7e26955')
      }
    }
    for(let i=0;i<9;i++)path(c,[[i*185,355],[i*185+84,355],[i*260-245,h],[i*260-366,h]],'#fffab421')
    for(let i=0;i<1800;i++){
      const x=rnd()*w,y=354+11*Math.sin(x*.02)+rnd()*40
      oval(c,x,y,8,4,choose(['#3f6338','#5f8037','#688e4b','#98ad55','#f3d3b3']))
    }
    path(c,[[0,497],[530,470],[w,435],[w,449],[490,490],[0,530]],'#e2ce9b')
    noise(c,w,h,rnd,16)
  }))
  k.plane(0,1,-17,34,14,0xffffff,art)
}

export function cloudBank(k){
  const {rnd}=k
  const map=surface(768,320,(c,w,h)=>{
    for(let i=0;i<29;i++){
      const x=88+rnd()*590,y=197-rnd()*78*Math.sin(x/w*PI)
      for(let j=0;j<42;j++){
        const a=x+rnd()*87-44,b=y+rnd()*47-j*1.18
        radial(c,a,b,19+rnd()*41,[[0,j<18?'#8da8c8cc':'#ffffffdf'],[.54,j<18?'#adc8dfb0':'#edf7ff88'],[1,'#ffffff00']])
      }
    }
  })
  const mat=k.unlit(map,{transparent:true,depthWrite:false})
  const drift={value:0}
  mat.onBeforeCompile=shader=>{
    shader.uniforms.drift=drift
    shader.vertexShader='uniform float drift;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x+=drift;')
  }
  k.animate(t=>{drift.value=10*Math.sin(t*.059)})
  for(const s of [-1,1])for(let i=0;i<18;i++){
    const z=13+rnd()*33,w=12+rnd()*24
    k.plane(rnd()*84-42,-5-rnd()*6,s*z,w,w*.39,0xffffff,mat,[0,s<0?0:PI,0])
  }
}
