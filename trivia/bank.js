const packs=import.meta.glob('./packs/*.js',{eager:true,import:'default'})
export const topics=Object.keys(packs).sort().flatMap(k=>packs[k])
