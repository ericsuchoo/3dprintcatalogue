import test from 'node:test';
import assert from 'node:assert/strict';
import {createImageQueue} from '../src/lib/image-queue.ts';
import {readFileSync} from 'node:fs';
function fixture(limit=4){let deliver;const observed=new Set();const started=[];const q=createImageQueue(limit,cb=>{deliver=cb;return {observe:e=>observed.add(e),unobserve:e=>observed.delete(e)}});const nodes=Array.from({length:12},(_,i)=>({i}));const cancel=nodes.map(n=>q.watch(n,()=>started.push(n.i)));const near=(ids,value=true)=>deliver(ids.map(i=>({target:nodes[i],isIntersecting:value})));return {q,nodes,cancel,near,started,observed};}
test('only four nearby deferred covers start; distant items never start',()=>{const f=fixture();f.near([0,1,2,3,4,5,6]);assert.deepEqual(f.started,[0,1,2,3]);f.q.finish(f.nodes[0]);assert.deepEqual(f.started,[0,1,2,3,4]);assert.equal(f.observed.has(f.nodes[0]),false);});
test('scrolling away removes waiting images from the admission set',()=>{const f=fixture(1);f.near([0,1,2]);f.near([1],false);f.cancel[0]();assert.deepEqual(f.started,[0,2]);f.cancel[2]();f.near([1]);assert.deepEqual(f.started,[0,2,1]);});
test('unmount releases slots; repeated completion is harmless',()=>{const f=fixture(1);f.near([0,1,2]);f.cancel[1]();f.cancel[0]();f.cancel[0]();assert.deepEqual(f.started,[0,2]);});
test('static card retains native lazy loading; deferred source is not present before admission',()=>{const s=readFileSync('src/components/StoreImage.tsx','utf8');assert.match(s,/strategy='native'/);assert.match(s,/src=\{admitted\?src:undefined\}/);assert.match(s,/<noscript>/);assert.match(s,/decoding="async"/);});
test('universe strip is not duplicated or automatically scrolled',()=>{const s=readFileSync('src/components/home-page/UniverseRail.tsx','utf8');assert.doesNotMatch(s,/setInterval|loopItems|\.\.\.items/);assert.match(s,/items\.map/);assert.match(s,/scrollBy/);});
test('motion is progressive enhancement with reduced-motion override',()=>{const css=readFileSync('src/styles/store-motion.css','utf8');assert.match(css,/@view-transition/);assert.match(css,/prefers-reduced-motion: reduce/);assert.match(css,/navigation: none/);assert.match(css,/200ms/);});
