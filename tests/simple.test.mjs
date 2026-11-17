import test from 'node:test';import assert from 'node:assert/strict';import {initial,impact,optimum} from '../dist/simple-model.js';
test('zero framing is the baseline for all parameter sets',()=>{for(const r of [0,.3,1])assert.equal(impact({...initial,r},0),0);});
test('no responders yields losses; all responders can benefit',()=>{assert.ok(impact({...initial,r:0},1)<0);assert.ok(impact({...initial,r:1,H:0},1)>0);});
test('analytic optimum is at least as good as all sampled framing levels',()=>{for(const r of [0,.1,.5,1])for(const H of [0,1,5]){const p={...initial,r,H},best=impact(p,optimum(p));for(let i=0;i<=100;i++)assert.ok(best+1e-10>=impact(p,i/100));}});
