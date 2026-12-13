import test from 'node:test'
import assert from 'node:assert/strict'
import {createTable,act,targets} from '../tables/base.js'
import {randomFleet,validFleet,proposeShip} from '../tables/deploy.js'

const fleet = [[0,1,2,3,4],[20,21,22,23],[40,41,42],[60,61,62],[98,99]]

test('seeded deployments use independent arrays, respect separation and cover the full sea',()=>{
  const covered = new Set()
  for (let seed=0;seed<100;seed++) {
    const ships = randomFleet(seed)
    assert.ok(validFleet(ships))
    assert.deepEqual(ships,createTable('fleet',seed).fleets[0])
    for (const [k,ship] of ships.entries()) for (const i of ship) {
      covered.add(i)
      for (const j of ships.slice(k+1).flat())
        assert.ok(Math.abs(i%10-j%10)+Math.abs(Math.floor(i/10)-Math.floor(j/10))>1)
    }
  }
  assert.equal(covered.size,100)
  const a = randomFleet(9), b = randomFleet(9)
  a[0].pop()
  assert.ok(validFleet(b))
})

test('manual deployment permits diagonal neighbors, rejects contact and malformed ships',()=>{
  const replace = ship=>[...fleet.slice(0,4),ship]
  assert.ok(validFleet(replace([73,74])))
  for (const ship of [[60,61],[63,64],[72,73],[52,62],[79,80],[99,100],[80,82],[80,91],
    [80,80],[80],['80',81],[80.5,81.5],null,[]]) assert.equal(validFleet(replace(ship)),false)
  for (const invalid of [null,[],fleet.slice(1),[...fleet,[]],Array(5)]) assert.equal(validFleet(invalid),false)
})

test('drag and rotation preserve the grabbed segment and never wrap across an edge',()=>{
  assert.deepEqual(proposeShip(fleet,0,99,false,4),[95,96,97,98,99])
  const line = proposeShip(fleet,0,79,true,2)
  assert.deepEqual(line,[59,69,79,89,99])
  assert.deepEqual(proposeShip([line],0,45,true,2),[43,44,45,46,47])
  for (const args of [[0,6],[0,60,true],[0,1,false,2],[0,10,true,2],[0,100],[0,-1],[5,0]])
    assert.deepEqual(proposeShip(fleet,...args),[])
  assert.deepEqual(fleet[0],[0,1,2,3,4])
})

test('the last cell is playable once per seat and identified as J10',()=>{
  const s = createTable('fleet')
  s.fleets[1]=structuredClone(fleet)
  assert.deepEqual([s.cols,s.rows,targets(s).length],[10,10,100])
  assert.ok(act(s,99))
  assert.match(s.status,/^J10 .*Hit/)
  assert.ok(act(s,99))
  assert.equal(act(s,99),false)
  assert.ok(act(s,98))
  assert.deepEqual(s.shots[0].slice(-2),[3,3])
})
