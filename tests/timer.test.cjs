const { test } = require('node:test');
const assert = require('node:assert/strict');
const { PencilTimer, distribute } = require('../js/timer.js');
test('background time uses deadline and finishes without restarting', () => {
  let now = 0; const timer = new PencilTimer(10000, () => now);
  timer.start(); now = 6500; assert.equal(timer.tick(), 3500);
  now = 50000; assert.equal(timer.tick(), 0); assert.equal(timer.state, 'finished');
  timer.start(); assert.equal(timer.state, 'finished');
});
test('pause preserves remainder, resume excludes paused time, reset restores duration', () => {
  let now = 0; const timer = new PencilTimer(10000, () => now);
  timer.start(); now = 2000; timer.pause(); now = 9000;
  assert.equal(timer.tick(), 8000); timer.start(); now = 10000;
  assert.equal(timer.tick(), 7000); timer.reset(); assert.equal(timer.tick(), 10000); assert.equal(timer.state, 'ready');
});
test('pause at deadline finishes', () => {
  const timer = new PencilTimer(0); timer.start(); timer.pause(); assert.equal(timer.state, 'finished');
});
test('proportional counts preserve exact total including empty colors', () => {
  assert.deepEqual(distribute(9, [7, 2, 1]), [6, 2, 1]);
  assert.deepEqual(distribute(5, [0, 0, 0]), [5, 0, 0]);
  for (let n = 1; n <= 60; n++) assert.equal(distribute(n, [7, 2, 1]).reduce((a,b) => a+b), n);
});

const { settings, autoCounts, customCounts, migrateSettings, removedPencils } = require('../js/timer.js');
test('duration and count are independent, with the requested examples', () => {
  for (const [minutes, count, unit] of [[45,9,300],[45,15,180],[45,12,225],[30,12,150]]) {
    const s = settings(minutes*60000, count, 'auto');
    assert.equal(s.durationMs, minutes*60000);
    assert.equal(s.counts.reduce((a,b)=>a+b), count);
    assert.equal(s.durationMs/count/1000, unit);
  }
  const before = settings(2700000,9,'auto'), after = settings(before.durationMs,15,'auto');
  assert.equal(after.durationMs,before.durationMs);
  assert.equal(settings(1800000,15,'auto').counts.reduce((a,b)=>a+b),15);
});
test('fractional pencil intervals use exact proportional boundaries and finish at the requested time', () => {
  for (const [duration,total] of [[10000,3],[1000,60],[61000,13],[2700000,14]]) {
    const s = settings(duration,total,'auto'); let now=0;
    const timer=new PencilTimer(s.durationMs,()=>now); timer.start();
    for (let k=1;k<=total;k++) {
      now=duration*k/total-.001;
      assert.equal(removedPencils(duration,total,timer.tick()),k-1);
      now=duration*k/total;
      assert.equal(removedPencils(duration,total,timer.tick()),k);
    }
    assert.equal(timer.state,'finished'); assert.equal(timer.remaining,0);
  }
});
test('automatic distribution always sums correctly with all three colors', () => {
  for(let n=3;n<=60;n++) { const counts=autoCounts(n); assert.equal(counts.reduce((a,b)=>a+b),n); assert.ok(counts.every(c=>Number.isInteger(c)&&c>=1)); }
  assert.deepEqual(autoCounts(9),[6,2,1]); assert.deepEqual(autoCounts(3),[1,1,1]);
  for(const n of [0,1,2,61,3.5,NaN]) assert.throws(()=>autoCounts(n));
});
test('custom distribution boundaries keep total fixed and reject invalid combinations', () => {
  assert.deepEqual(customCounts(12,2,1),[9,2,1]);
  assert.deepEqual(customCounts(12,12,0),[0,12,0]);
  assert.deepEqual(customCounts(12,0,12),[0,0,12]);
  assert.deepEqual(customCounts(1,0,0),[1,0,0]);
  assert.deepEqual(customCounts(12,0,0),[12,0,0]);
  for(const values of [[12,7,6],[12,-1,1],[12,1.5,1],[0,0,0],[61,0,0]]) assert.throws(()=>customCounts(...values));
});
test('migrates valid old settings preserving total time and color counts', () => {
  assert.deepEqual(migrateSettings({counts:[6,2,1],seconds:300}),{durationMs:2700000,mode:'custom',counts:[6,2,1]});
  assert.deepEqual(migrateSettings({counts:[1,0,0],seconds:1}),{durationMs:1000,mode:'custom',counts:[1,0,0]});
  const s=settings(123000,12,'auto'); assert.deepEqual(migrateSettings(s),s);
  for (const s of [null,{}, {counts:[1,-1,2],seconds:20},{counts:[60,1,0],seconds:20},{counts:[1,0,0],seconds:0}]) assert.equal(migrateSettings(s),null);
});
test('invalid durations are rejected',()=>{ for(const duration of [0,-1,999,1000.5,Infinity,NaN,432000001]) assert.throws(()=>settings(duration,9,'auto')); });
