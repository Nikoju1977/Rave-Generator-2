'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert(script&&script.length>15000,'Standalone audio engine must exist');
new Function(script);
for(const id of ['wavBtn','recordBtn','exportBars','importProjectBtn','projectInput','saveProjectBtn','shareWavBtn']){
 assert(html.includes('id="'+id+'"'),'Required UI control '+id);
}
assert(script.includes("if(!confirm('Remplacer les patterns"),'Import confirmation required');
assert(script.indexOf('const nextSamples={}')<script.indexOf('stop();\n  state=validated;customSamples=nextSamples'),'Decode before mutating project state');
assert(script.includes("return new Uint8Array(bytes)"),'WAV PCM encoder present');
assert(script.includes("new OfflineAudioContext(2"),'True stereo offline render');
// Exercise the actual chunk encoder and RIFF assembler, not an obsolete source string.
const vm=require('node:vm');
const start=script.indexOf('function wavFromChunks('),end=script.indexOf('function updateWavRecordStatus(',start);
assert(start>=0&&end>start,'Live capture encoder functions present');
const context=vm.createContext({Blob,WAV_RECORD_LIMIT_SECONDS:600});
vm.runInContext(script.slice(start,end),context,{timeout:1000});
const capture=vm.runInContext('(()=>{const c={frames:0,sampleRate:48000,chunks:[]};appendWavChunk(c,new Float32Array([-1,.5,NaN]),new Float32Array([1,-.5,Infinity]));return c})()',context);
assert.equal(capture.frames,3);
context.capture=capture;
const blob=vm.runInContext('wavFromChunks(capture.chunks,capture.frames,capture.sampleRate)',context);
async function verifyLiveWav(){
 const b=Buffer.from(await blob.arrayBuffer());
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WAVE');assert.equal(b.readUInt32LE(4),b.length-8);
 assert.equal(b.readUInt16LE(22),2);assert.equal(b.readUInt32LE(24),48000);assert.equal(b.readUInt16LE(34),16);assert.equal(b.readUInt32LE(40),12);assert.equal(b.length,56);
 assert.deepEqual(Array.from({length:6},(_,i)=>b.readInt16LE(44+2*i)),[-32768,32767,16383,-16384,0,0]);
}
verifyLiveWav().then(()=>console.log('PASS actual live WAV encoder PCM bytes')).catch(e=>{console.error(e);process.exitCode=1;});
const sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
const cache=sw.match(/const CACHE=['"]([^'"]+)['"]/);
assert(cache&&/^rave-generator-2-[a-z0-9-]+$/.test(cache[1]),'PWA cache is versioned');
console.log('PASS Rave Generator 2: UI controls, script syntax, safe import and WAV engines');
