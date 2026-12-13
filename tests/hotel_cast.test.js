import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {fabric} from '../mystery/world/castKit.js'

test('Hotel • the two leads and extra party members use separate shader programs for different joint counts',()=>{
  const suit=n=>fabric(null,0,null,Array.from({length:n},()=>new Matrix4()))
  const lead=suit(11),extra=suit(7),same=suit(11)
  try{
    const glsl=m=>{
      const shader={vertexShader:'',fragmentShader:'',uniforms:{}}
      m.onBeforeCompile(shader)
      return shader.vertexShader
    }
    assert.match(glsl(lead),/frames\[11\]/)
    assert.match(glsl(extra),/frames\[7\]/)
    assert.notEqual(lead.customProgramCacheKey(),extra.customProgramCacheKey())
    assert.equal(lead.customProgramCacheKey(),same.customProgramCacheKey())
  }finally{
    lead.dispose();extra.dispose();same.dispose()
  }
})
