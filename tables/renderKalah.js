import * as T from 'three'
import {pi,tau,ease,mix,range,cellGrid} from './renderKit.js'
import {makeBoard,wells} from './kalahBoard.js'
export {buildCoast} from './kalahCoast.js'

// A view-dependent reflection of the bright sky and the dark tabletop, plus
// the colored caustic on the side away from the sun. All 48 beads share a draw.
function glass(root){
  const mat=new T.ShaderMaterial({
    vertexShader:`
      varying vec3 n,eye,tint;
      void main(){
        vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
        n=normalize(mat3(modelMatrix*instanceMatrix)*normal);
        tint=instanceColor;
        eye=cameraPosition-world.xyz;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      varying vec3 n,eye,tint;
      void main(){
        vec3 N=normalize(n),V=normalize(eye),R=reflect(-V,N);
        vec3 L=normalize(vec3(-.6,1.,-.44));
        float f=clamp(dot(N,V),0.,1.);
        float rim=pow(1.-f,3.);
        float sun=max(dot(R,L),0.);
        vec3 caustic=normalize(V-.64*L);
        float glow=pow(max(dot(caustic,N),0.),11.);
        vec3 c=tint*(.20+.42*f+.34*dot(L,N)+1.23*glow);
        c+=sqrt(tint)*(.16*rim+.4*glow);
        c+=vec3(.37,.75,.85)*(.12+rim*.45)*smoothstep(.36,.89,R.y);
        c+=vec3(.98,.79,.5)*rim*.39;
        c+=vec3(1.,.96,.85)*(pow(sun,38.)*2.7+.32*pow(sun,7.));
        c+=vec3(.82,.98,1.)*smoothstep(.945,.985,dot(R,normalize(vec3(.6,.72,.42))))*.92;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  })
  const beads=new T.InstancedMesh(new T.SphereGeometry(1,24,16),mat,48)
  const colors=[0x04cfba,0xff7426,0x265bed,0xffc52d,0xe42445,0x70cf4b,0xffecc8,0x16aeec]
  for(let i=0;i<48;i++)beads.setColorAt(i,new T.Color(colors[(i*3+Math.floor(i/4)*3)%8]))
  beads.frustumCulled=false
  beads.castShadow=true
  beads.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(beads)
  const transform=new T.Object3D()
  return (i,p)=>{
    transform.position.copy(p)
    transform.rotation.y=i*2.4
    transform.scale.set(.122,.109,.127)
    transform.updateMatrix()
    beads.setMatrixAt(i,transform.matrix)
    beads.instanceMatrix.needsUpdate=true
  }
}

// Pits fill from the middle out, with rotated layers above the lip. Store
// slots follow a staggered grid along the board's two long scooped ends.
const storeSlots=[]
for(let j=-4;j<=4;j++)for(let i=-1;i<=1;i++){
  if(Math.abs(j)===4&&i)continue
  storeSlots.push([(i+.16*(j%2))*.255,j*.232])
}
storeSlots.sort((a,b)=>Math.abs(a[1])-Math.abs(b[1]))
function slot(i,index){
  const {x,z,store}=wells[i]
  if(store){
    const [u,v]=storeSlots[index%storeSlots.length],layer=Math.floor(index/storeSlots.length)
    return new T.Vector3(x+u,-.039+.21*layer+.035*(u*u*10+v*v),z+v)
  }
  const layer=Math.floor(index/7),n=index%7
  const angle=[0,0,2,4,1,3,5][n]*tau/6+i*1.47+layer*pi/6
  const d=n===0?0:.258
  return new T.Vector3(x+d*Math.cos(angle),-.048+.214*layer+(n?.027:0),z+d*1.06*Math.sin(angle))
}
const counts=s=>s.board.concat(s.points)

function arrange(s){
  let id=0
  return counts(s).map(n=>range(n).map(()=>id++))
}

// Track individual bead colors across moves. The logical board only needs
// counts, so animation state stays local to this renderer.
function movements(s,piles){
  const source=s.last,hand=piles[source].splice(0)
  const step=Math.min(.16,2.4/hand.length)
  const sequence=hand.map((id,j)=>{
    const dest=s.sow[j],land=.68+(j+1)*step
    const end=slot(dest,piles[dest].length)
    piles[dest].push(id)
    return {id,from:slot(source,j),end,dest,land}
  })
  const drops=[],last=sequence.at(-1).land
  // Spread the last capture or sweep along short, staggered arcs.
  function collect(i,store){
    for(const [j,id] of piles[i].splice(0).entries()){
      const end=slot(store,piles[store].length)
      piles[store].push(id)
      drops.push({id,from:slot(i,j),end,source:i,store,land:sequence.find(a=>a.id===id)?.land??0})
    }
  }
  if(s.capture){
    const end=s.sow.at(-1),store=end<6?13:12
    collect(end,store)
    collect((end+6)%12,store)
  }
  if(s.result)for(let i=0;i<12;i++)collect(i,i<6?13:12)
  for(const [i,drop] of drops.entries())drop.start=last+.055+.31*i/drops.length
  return {sequence,drops,step,last}
}

export function kalah({root,hands}){
  const {pick}=cellGrid(6,2,1.04,1.7,.12)
  const marks=makeBoard(root),put=glass(root)
  let moves=-1,piles,plan
  const locations=range(48).map(()=>new T.Vector3())
  const fingertip=new T.Vector3()
  function update(s,{animation,legal,hover}){
    if(moves!==s.moves){
      if(moves!==s.moves-1||!piles)piles=arrange(animation?.before||s)
      plan=(animation||moves===s.moves-1&&moves>=0)?movements(s,piles):null
      moves=s.moves
      for(const [i,pile] of piles.entries())for(const [j,id] of pile.entries())locations[id]=slot(i,j)
    }
    for(const [id,p] of locations.entries())put(id,p)
    if(!animation||!plan){
      marks(counts(s),legal,legal.includes(hover)?hover:-1)
      return
    }
    const {before,duration,progress}=animation,t=duration*progress
    const {sequence,drops,step,last}=plan
    const shown=counts(before)
    if(t>=.37)shown[s.last]=0
    const path=(t-.47)/step
    const j=Math.max(0,Math.min(sequence.length-1,Math.floor(path)))
    const from=wells[j?sequence[j-1].dest:s.last],to=wells[sequence[j].dest]
    const u=ease(path-j)
    fingertip.set(mix(from.x,to.x,u),.045+.4*ease(t,.36,.51)+.06*Math.sin(pi*u),mix(from.z,to.z,u))
    const grip=ease(t,.21,.38)*(1-ease(t,last-.225,last-.065))
    const visible=ease(t,0,.285)*(1-ease(t,last-.15,last+.15))
    hands.pose(before.turn,fingertip.x,fingertip.y,fingertip.z,grip,visible)
    const p=new T.Vector3()
    for(const [a,{id,from,end,land,dest}] of sequence.entries()){
      if(t>=land){shown[dest]++;continue}
      const lift=ease(t,.31,.469),fall=Math.max(0,1-(land-t)/.21)
      const spread=.12*(1-fall)
      p.copy(from).lerp(fingertip,lift)
      p.x+=lift*spread*Math.cos(a*2.4)
      p.z+=lift*spread*Math.sin(a*2.4)
      p.y+=lift*.065*(a%3)
      if(fall>0){
        const well=wells[dest]
        p.set(mix(well.x,end.x,fall),mix(.48,end.y,fall*fall),mix(well.z,end.z,fall))
      }
      put(id,p)
    }
    for(const {id,source,store,from,end,start,land} of drops){
      if(t<land)continue
      if(t<start){put(id,from);continue}
      shown[source]--
      const f=ease(t,start,start+.38)
      if(f===1){shown[store]++;continue}
      p.lerpVectors(from,end,f)
      p.y+=Math.sin(f*pi)*(.69+.06*(id%4))
      put(id,p)
    }
    marks(shown,[],t<.4?s.last:sequence[j].dest)
  }
  return {update,pick}
}
