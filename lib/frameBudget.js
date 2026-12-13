// Track the cadence this browser actually delivers, including 90, 120, 144
// and 240 Hz. A lone fast frame after a stall isn't a new display mode.
export function frameBudget(){
  const intervals=[]
  let target=1/60,scale=1,steady=0,pressure=0,cooldown=0
  return {
    get scale(){return scale},
    get target(){return target},
    reset(){
      intervals.length=0
      target=1/60;scale=1;steady=pressure=cooldown=0
    },
    sample(dt){
      if(!Number.isFinite(dt)||dt<=0||dt>.12)return false
      intervals.push(dt)
      if(intervals.length<48)return false
      intervals.sort((a,b)=>a-b)
      const quick=intervals[9],typical=intervals[23],slow=intervals[36]
      intervals.length=0
      // Extremely short intervals also occur in uncapped developer tools.
      if(quick>=.0037&&quick<target*.88)target=quick
      // A stable, slower refresh rate (such as battery saver) should not
      // leave the device permanently rendering a smaller image.
      if(typical>=.0037&&typical>target*1.4&&slow<=typical*1.12&&quick>=typical*.88)
        target=Math.min(1/60,typical)
      const over=slow>target*1.36||typical>target*1.24
      pressure=over?pressure+1:0
      steady=slow<=target*1.12?steady+48*typical:0
      if(cooldown>0){cooldown--;return false}
      if(pressure>=2&&scale>.65){
        scale=Math.max(.65,scale*.84);pressure=0;cooldown=1
        return true
      }
      if(steady>=5&&scale<1){
        scale=Math.min(1,scale+.075);steady=0;cooldown=1
        return true
      }
      return false
    }
  }
}
