import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {sha,prefix,verifyIndex,verifyShard,resolveSelection,boundedHTTPS,localRead} from '../lib/catalog.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const cli=path.join(root,'bin','buddy-skill.js');
const run=(...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});
const temp=t=>{const p=fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'buddy-skill-'));t.after(()=>fs.rmSync(p,{recursive:true,force:true}));return p;};
const indexBytes=fs.readFileSync(path.join(root,prefix,'index.json')),pin=sha(indexBytes);
const index=JSON.parse(indexBytes);
const router=fs.readFileSync(path.join(root,'router','SKILL.md'));
const legacy=fs.readFileSync(path.join(root,'router','versions','0.1.0','SKILL.md'));
const previous=fs.readFileSync(path.join(root,'router','versions','0.2.0','SKILL.md'));
const mock=()=>{const calls=[];return {calls,read:async p=>{calls.push(p);return localRead(root)(p);}}}
test('validate 12 skills in 6 categories and legacy check',()=>{
 const r=run('validate');assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/Validated 12 skills in 6 categories/);
 assert.equal(run('list').stdout.trim().split('\n').length,12);
});
test('list filters categories and unknown category rejects',()=>{
 assert.equal(run('list','--category','frontend').stdout.trim().split('\n').length,3);assert.equal(run('list','--category','unknown').status,1);
});
test('exact named skill is isolated to index, shard and one body',async()=>{
 const m=mock();const r=await resolveSelection(m.read,pin,{name:'buddy-anthropics-frontend-design'},true);
 assert.equal(r.skills.length,1);assert.equal(r.skills[0].status,'upstream-original');
 assert.deepEqual(m.calls,[prefix+'index.json',prefix+'shards/frontend.json',prefix+'skills/buddy-anthropics-frontend-design/SKILL.md']);
 assert.match(r.bodies[0].text,/name: frontend-design/);assert.equal(r.skills[0].source.blob_sha,'a5333457c414d20d625f307df945842c0952ecc3');
});
test('category reads only its selected shard and bodies',async()=>{
 const m=mock();const r=await resolveSelection(m.read,pin,{category:'frontend'},true);assert.equal(r.skills.length,2);
 assert.equal(m.calls.length,4);assert.equal(m.calls[1],prefix+'shards/frontend.json');assert.ok(m.calls.slice(2).every(p=>r.skills.some(s=>s.path===p)));
});
test('task selection uses metadata and returns one exact best match',async()=>{
 const m=mock();const r=await resolveSelection(m.read,pin,{task:'csharp typescript breaking contract'},true);
 assert.equal(r.skills[0].name,'buddy-github-api-breaking-change-detector');assert.equal(m.calls.length,3);
});
test('unknown and explicitly ambiguous categories fail closed before body fetch',async()=>{
 const m=mock();await assert.rejects(resolveSelection(m.read,pin,{task:'zzzz'},true),/No matching category/);
 const x=structuredClone(index);x.shards[0].tags=['tie'];x.shards[1].tags=['tie'];const bytes=Buffer.from(JSON.stringify(x));
 const calls=[];await assert.rejects(resolveSelection(async p=>{calls.push(p);return bytes;},sha(bytes),{task:'tie'},true),/Ambiguous categories/);assert.equal(calls.length,1);
});
test('duplicate names across shards are rejected',()=>{
 const x=structuredClone(index);x.shards[1].names[0]=x.shards[0].names[0];assert.throws(()=>verifyIndex(x),/Duplicate/);
});
test('duplicate, malicious, inactive and unlicensed entries are rejected',()=>{
 const d=index.shards.find(s=>s.category==='architecture');const s=JSON.parse(fs.readFileSync(path.join(root,d.path)));
 const cases=[x=>x.skills[1].name=x.skills[0].name,x=>x.skills[0].path='../README.md',x=>x.skills[0].active=false,x=>{const a=x.skills.find(v=>v.status==='upstream-original');delete a.source;}];
 for(const change of cases){const x=structuredClone(s);change(x);assert.throws(()=>verifyShard(x,d));}
});
test('tampered index, shard and skill content fail closed',async()=>{
 for(const part of ['index.json','shards/frontend.json','skills/buddy-anthropics-frontend-design/SKILL.md']){
  const reads=[];await assert.rejects(resolveSelection(async p=>{reads.push(p);const b=await localRead(root)(p);return p.endsWith(part)?Buffer.concat([b,Buffer.from('x')]):b;},pin,{name:'buddy-anthropics-frontend-design'},true),/Integrity mismatch/);
 }
});
test('remote adapter denies unsafe path and oversize response, rejects redirect',async()=>{
 let called=false;await assert.rejects(boundedHTTPS('../secret',async()=>{called=true;}),/Unsafe/);assert.equal(called,false);
 const mocked=async(url,opts)=>{assert.match(url,/raw.githubusercontent.com\/Sumit-tech01\/buddy-skill/);assert.equal(opts.redirect,'error');return new Response('large',{headers:{'content-length':'200000'}});};
 await assert.rejects(boundedHTTPS(prefix+'index.json',mocked),/exceeds limit/);
});
test('CLI show and resolve are actual entrypoints and reject traversal or multiple selectors',()=>{
 const r=run('show','buddy-anthropics-frontend-design');assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/name: frontend-design/);assert.equal(run('show','../README.md').status,1);
 assert.equal(JSON.parse(run('resolve','--name','buddy-anthropics-frontend-design').stdout).skills.length,1);
 assert.equal(run('resolve','--name','buddy-anthropics-frontend-design','--category','architecture').status,1);
});
test('dry-run never creates directories',t=>{
 const p=temp(t);const dst=path.join(p,'nested','SKILL.md');assert.equal(run('install','--target',dst,'--dry-run').status,0);assert.equal(fs.existsSync(path.dirname(dst)),false);
});
test('Codex and Claude adapters install one router and rerun harmlessly',t=>{
 for(const [agent,folder] of [['codex','.agents'],['claude','.claude']]){
  const p=temp(t);const r=run('install','--agent',agent,'--project',p);assert.equal(r.status,0,r.stderr);const dir=path.join(p,folder,'skills','buddy-skill');
  assert.deepEqual(fs.readdirSync(dir),['SKILL.md']);assert.deepEqual(fs.readFileSync(path.join(dir,'SKILL.md')),router);assert.match(run('install','--agent',agent,'--project',p).stdout,/Already installed/);
 }
});
test('update and rollback migrate exact known versions without extra files',t=>{
 const p=temp(t),dest=path.join(p,'SKILL.md');fs.writeFileSync(dest,legacy);
 assert.equal(run('update','--target',dest,'--dry-run').status,0);assert.deepEqual(fs.readFileSync(dest),legacy);
 assert.equal(run('update','--target',dest).status,0);assert.deepEqual(fs.readFileSync(dest),router);assert.deepEqual(fs.readdirSync(p),['SKILL.md']);
 assert.equal(run('rollback','--target',dest).status,0);assert.deepEqual(fs.readFileSync(dest),previous);assert.deepEqual(fs.readdirSync(p),['SKILL.md']);
 assert.equal(run('update','--target',dest).status,0);assert.deepEqual(fs.readFileSync(dest),router);
});
test('install/update/rollback refuse edited files or absent targets',t=>{
 const p=temp(t),dest=path.join(p,'SKILL.md');assert.equal(run('rollback','--target',dest).status,1);fs.writeFileSync(dest,'local edits');
 for(const command of ['install','update','rollback'])assert.equal(run(command,'--target',dest).status,1);assert.equal(fs.readFileSync(dest,'utf8'),'local edits');
});
test('symlink parent and destination refused and victim remains unchanged',t=>{
 const p=temp(t),victim=path.join(p,'victim'),link=path.join(p,'link');fs.mkdirSync(victim);
 try{fs.symlinkSync(victim,link,process.platform==='win32'?'junction':'dir');}catch(e){t.skip('Symlinks unavailable: '+e.code);return;}
 assert.equal(run('install','--target',path.join(link,'SKILL.md')).status,1);assert.deepEqual(fs.readdirSync(victim),[]);
 const real=path.join(victim,'target');fs.writeFileSync(real,'keep');try{fs.symlinkSync(real,path.join(p,'SKILL.md'),'file');}catch(e){t.skip('File symlink unavailable: '+e.code);return;}
 assert.equal(run('install','--target',path.join(p,'SKILL.md')).status,1);assert.equal(fs.readFileSync(real,'utf8'),'keep');
});
test('unsupported adapter and unsafe filename are rejected',()=>{
 assert.equal(run('install').status,1);assert.equal(run('install','--agent','unknown','--project','.').status,1);assert.equal(run('install','--target','wrong.txt').status,1);
});

test('explicit-only source skills are not loaded by category or task routing',async()=>{
 const m=mock(),r=await resolveSelection(m.read,pin,{category:'documentation'},true);
 assert.deepEqual(r.skills.map(s=>s.name),['buddy-microsoft-github-issue-creator']);
 const explicit=await resolveSelection(m.read,pin,{name:'buddy-mattpocock-handoff'},true);
 assert.match(explicit.bodies[0].text,/disable-model-invocation: true/);
 assert.equal(explicit.skills[0].invocation,'explicit');
 await assert.rejects(resolveSelection(m.read,pin,{task:'handoff summary context'},true),/No exact skill match/);
});
test('source metadata mismatch and tampered notice are detectable',async()=>{
 const d=index.shards.find(s=>s.category==='frontend');const s=JSON.parse(fs.readFileSync(path.join(root,d.path)));
 const invalid=structuredClone(s);invalid.skills[0].source.commit='bad';assert.throws(()=>verifyShard(invalid,d),/provenance/);
 const wrong=structuredClone(s);wrong.skills[0].source.notice='../secret';assert.throws(()=>verifyShard(wrong,d),/provenance/);
 const reg=JSON.parse(fs.readFileSync(path.join(root,prefix,'registry.json')));
 for(const skill of reg.skills){
   const notice=fs.readFileSync(path.join(root,skill.source.notice));assert.equal(sha(notice),skill.source.notice_sha256);
   const body=fs.readFileSync(path.join(root,prefix,'skills',skill.name,'SKILL.md'));assert.ok(body.toString().includes('name: '+skill.source.original_name+'\n'));
 }
});
test('discovery inventory stays separate and is not served by router',async()=>{
 const sources=JSON.parse(fs.readFileSync(path.join(root,prefix,'sources.json')));
 assert.equal(sources.repositories.reduce((n,r)=>n+r.active_imports,0),12);
 assert.equal(sources.repositories.reduce((n,r)=>n+r.reference_only_count,0),834);
 assert.equal(sources.repositories.find(r=>r.repository==='vercel-labs/agent-skills').active_imports,0);
 await assert.rejects(boundedHTTPS(prefix+'sources.json',async()=>{throw Error('unexpected fetch')}),/Unsafe/);
});

test('discovery CLI filters by source and path, with no activation',()=>{
 const r=run('discover','--source','vercel','--name','react');
 assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/vercel-labs\/agent-skills\t.+react.+REFERENCE ONLY/);
 assert.match(r.stderr,/not installed or enabled/);assert.equal(run('discover','--source','not-a-source').stdout,'');
});
