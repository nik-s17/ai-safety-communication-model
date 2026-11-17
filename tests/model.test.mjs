import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,probabilities,duration,population,responseWeights,outcome,simulate} from '../dist/model.js';
test('probabilities are normalized, including extreme scores',()=>{for(const d of [0,1])for(const z of [0,1]){const a=probabilities(defaults,d,1,z,1000,-1000);assert.ok(Math.abs(a.reduce((a,b)=>a+b)-1)<1e-12);assert.ok(a.every(x=>x>=0&&x<=1));}});
test('contribution integral handles zero attrition and training beyond horizon',()=>{assert.equal(duration(5,1,0),4);assert.equal(duration(1,2,.1),0);assert.ok(Math.abs(duration(5,1,.2)-(Math.exp(-.2)-Math.exp(-1))/.2)<1e-12);});
test('responder calibration preserves population mean at every correlation',()=>{const pop=population(defaults,1);for(const k of [-3,0,3]){const w=responseWeights(pop,.2,k);assert.ok(Math.abs(w.reduce((a,b)=>a+b)/w.length-.2)<1e-10);}});
test('comparison is exactly zero for identical communication',()=>{const s=simulate({...defaults,N:40,d:0,a:defaults.a0},8);assert.ok(s.samples.every(x=>x===0));});
test('responders can benefit from urgency; discouragement can hurt',()=>{const p={...defaults,N:100,lambda:0,gamma:0,lag:0,cF:10},pop=population(p,2);const base=outcome(p,pop,responseWeights(pop,1,0),0,p.a).total;assert.ok(outcome(p,pop,responseWeights(pop,1,0),1,p.a).total>base);assert.ok(outcome(p,pop,responseWeights(pop,0,0),1,p.a).total<base);});
test('simulation is reproducible and finite at endpoint settings',()=>{const p={...defaults,N:20,r:0,T:.5,lag:3,h:0};const a=simulate(p,4),b=simulate(p,4);assert.deepEqual(a,b);assert.ok(a.samples.every(Number.isFinite));});
