export const TAU = Math.PI * 2
export const clamp = (x,lo,hi) => Math.min(hi, Math.max(lo,x))
export const mix = (a,b,t) => a+(b-a)*t
export const dist = (x1,y1,x2,y2) => Math.hypot(x2-x1,y2-y1)
export function rand(s) {
  let a = s.seed = ((s.seed|0) + 0x6d2b79f5) >>> 0
  a = Math.imul(a ^ a >>> 15, a | 1)
  a ^= a + Math.imul(a ^ a >>> 7, a | 61)
  return ((a ^ a >>> 14) >>> 0) / 4294967296
}
export function rng(seed) { const s={seed}; return () => rand(s) }
export function circle(c,x,y,r,fill,stroke,lineWidth=1) {
  c.beginPath()
  c.arc(x,y,Math.max(0,r),0,TAU)
  if(fill){c.fillStyle=fill; c.fill()}
  if(stroke){c.strokeStyle=stroke; c.lineWidth=lineWidth; c.stroke()}
}
export function rect(c,x,y,w,h,fill,radius=0) {
  c.fillStyle=fill
  if(!radius) return c.fillRect(x,y,w,h)
  c.beginPath();c.roundRect(x,y,w,h,radius);c.fill()
}
export function line(c,x1,y1,x2,y2,color,width=1) {
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2)
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
export function label(c,text,x,y,size=20,color='#fff',align='center',weight=800){
  c.textBaseline='middle';c.textAlign=align;c.fillStyle=color
  c.font=weight+' '+size+'px Outfit, sans-serif';c.fillText(text,x,y)
}
export function glow(c,x,y,r,color){
  if(r<=0)return
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,/^#[\da-f]{6}([\da-f]{2})?$/i.test(color)?color.slice(0,7)+'00':'transparent')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
export function sky(c,top,bottom){
  const g=c.createLinearGradient(0,0,0,720)
  g.addColorStop(0,top);g.addColorStop(1,bottom)
  rect(c,0,0,1280,720,g)
}
