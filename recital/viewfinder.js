// Film grain is a small repeatable sheet, shifted across the ground glass.
// Never read back the hotel's full-resolution WebGL surface.
export function makeFinder(){
  const tile=document.createElement('canvas')
  tile.width=tile.height=192
  const ctx=tile.getContext('2d'),pixels=ctx.createImageData(192,192)
  let rand=709
  for(let i=0;i<pixels.data.length;i+=4){
    rand=(Math.imul(1664525,rand)+1013904223)>>>0
    const v=rand>>>24
    pixels.data.set([v,v,v,88+(i%3072<768?100:0)],i)
  }
  ctx.putImageData(pixels,0,0)
  let pattern
  return function finder(c,w,t,reduced,pulse=0){
    const frame=reduced?0:Math.floor(t*14),x=(frame*61)%192,y=(frame*37)%192
    c.save()
    const vignette=c.createRadialGradient(w/2,350,72,w/2,350,Math.hypot(w/2,375))
    vignette.addColorStop(0,'#bdfffa09')
    vignette.addColorStop(.65,'#18303928')
    vignette.addColorStop(1,'#020806da')
    c.fillStyle=vignette;c.fillRect(0,0,w,720)
    c.save()
    c.translate(-x,-y)
    c.globalAlpha=reduced?.08:.15+pulse*.21
    c.fillStyle=pattern??=c.createPattern(tile,'repeat')
    c.fillRect(x,y,w,720)
    c.restore()
    const a=w*.285,b=157
    c.translate(w/2,342)
    c.strokeStyle='#e2f4d8ad';c.lineWidth=1.6
    c.beginPath()
    for(const dx of [-1,1])for(const dy of [-1,1]){
      c.moveTo(dx*(a-27),dy*b);c.lineTo(dx*a,dy*b);c.lineTo(dx*a,dy*(b-24))
    }
    c.moveTo(-9,0);c.lineTo(9,0);c.moveTo(0,-9);c.lineTo(0,9)
    c.stroke()
    c.restore()
  }
}
