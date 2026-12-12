import test from 'node:test';
import assert from 'node:assert/strict';
import {comparisonSelection,traceScope,selectionReference,revealOffset} from '../dist/workspace-controls.js';

test('comparison defaults to open traces including the current one and only adds closed files explicitly',()=>{
  const list=[{id:'old'},{id:'demo',demo:true},{id:'busy',busy:true},{id:'a'},{id:'b'},{id:'c'}];
  assert.deepEqual(comparisonSelection(list,['demo','busy','a','b','c'],'c'),['a','c']);
  assert.deepEqual(comparisonSelection(list,['b'],'b'),['b']);
  assert.deepEqual(comparisonSelection(list,[],'b',new Set(['old','busy','c','b'])),['old','c','b']);
  assert.deepEqual(comparisonSelection(list,['a'],'a',new Set()),[]);
});

test('selection keeps its own bounds and tracks even after panning and filtering',()=>{
  const tracks=[0,1,2].map(id=>({id,count:1}));
  const state={info:{start:0,end:50,tracks},tracks:[tracks[1]],start:10,end:30,area:{start:4,end:7,trackIds:[0,2]}};
  assert.deepEqual(traceScope(state,'area'),{start:4,end:7,trackIds:[0,2]});
  assert.deepEqual(traceScope(state,'window'),{start:10,end:30,trackIds:[1]});
  assert.deepEqual(traceScope(state,'filter'),{start:0,end:50,trackIds:[1]});
  assert.deepEqual(traceScope(state,'area',{tracks:[tracks[2]]}).trackIds,[2]);
  assert.equal(traceScope({...state,area:null},'area'),null);
  assert.deepEqual(traceScope(state,'all').trackIds,[0,1,2]);
});

test('tab state omits event content and a newly opened drawer reveals only the clipped row',()=>{
  assert.deepEqual(selectionReference({trackId:0,offset:32,length:64,args:{a:1},label:'event',raw:'bytes'}),{trackId:0,offset:32,length:64});
  assert.equal(selectionReference(null),null);
  assert.equal(revealOffset({y:80,h:20},0,100),0);
  assert.equal(revealOffset({y:80,h:20},0,70),30);
  assert.equal(revealOffset({y:80,h:20},90,70),80);
});
