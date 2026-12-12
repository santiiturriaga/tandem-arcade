const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(7)),b=>alphabet[b&31]).join('')
export function roomCode(s){
  const code=(s.match(/#(?:room=)?([a-z0-9-]+)/i)?.[1]||s).toUpperCase().replace(/[\s-]/g,'')
  return code.length===7&&[...code].every(c=>alphabet.includes(c))?code:''
}
