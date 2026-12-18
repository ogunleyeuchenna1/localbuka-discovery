import test from 'node:test';
import assert from 'node:assert/strict';
import {debounce,searchParams} from './search.mjs';
test('rapid typing sends only the final search and cancellation suppresses stale work',async()=>{
 const seen=[],schedule=debounce(v=>seen.push(v),10);schedule('su');schedule('suya');await new Promise(r=>setTimeout(r,30));schedule('old');schedule.cancel();await new Promise(r=>setTimeout(r,30));assert.deepEqual(seen,['suya']);
});
test('combined filters round-trip',()=>{const p=searchParams({q:'rice & beans',cuisine:['Swallow','Suya'],price:''},2);assert.deepEqual(Object.fromEntries(new URLSearchParams(p.toString())),{page:'2',q:'rice & beans',cuisine:'Swallow,Suya'})});
