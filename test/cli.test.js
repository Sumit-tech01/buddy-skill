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
const mock=()=>{const calls=[];return {calls,read:async p=>{calls.push(p);return localRead(root)(p);}}}
test('validate 51 skills in 13 categories and legacy check',()=>{
 const r=run('validate');assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/Validated 51 skills in 13 categories/);
 assert.equal(run('list').stdout.trim().split('\n').length,51);
});
test('list filters categories and unknown category rejects',()=>{
 assert.equal(run('list','--category','frontend').stdout.trim().split('\n').length,5);assert.equal(run('list','--category','unknown').status,1);
});
test('exact named skill is isolated to index, shard and one body',async()=>{
 const m=mock();const r=await resolveSelection(m.read,pin,{name:'domain-modeling'},true);
 assert.equal(r.skills.length,1);assert.equal(r.skills[0].status,'reviewed-adaptation');
 assert.deepEqual(m.calls,[prefix+'index.json',prefix+'shards/architecture.json',prefix+'skills/domain-modeling/SKILL.md']);
 assert.match(r.bodies[0].text,/MIT License/);
});
test('category reads only its selected shard and bodies',async()=>{
 const m=mock();const r=await resolveSelection(m.read,pin,{category:'frontend'},true);assert.equal(r.skills.length,5);
 assert.equal(m.calls.length,7);assert.equal(m.calls[1],prefix+'shards/frontend.json');assert.ok(m.calls.slice(2).every(p=>r.skills.some(s=>s.path===p)));
});
test('task selection uses metadata and returns one exact best match',async()=>{
 const m=mock();const r=await resolveSelection(m.read,pin,{task:'whatsapp messaging webhook agent'},true);
 assert.equal(r.skills[0].name,'whatsapp-agent-integration');assert.equal(m.calls.length,3);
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
 const cases=[x=>x.skills[1].name=x.skills[0].name,x=>x.skills[0].path='../README.md',x=>x.skills[0].active=false,x=>{const a=x.skills.find(v=>v.status==='reviewed-adaptation');delete a.source;}];
 for(const change of cases){const x=structuredClone(s);change(x);assert.throws(()=>verifyShard(x,d));}
});
test('tampered index, shard and skill content fail closed',async()=>{
 for(const part of ['index.json','shards/frontend.json','skills/frontend-build/SKILL.md']){
  const reads=[];await assert.rejects(resolveSelection(async p=>{reads.push(p);const b=await localRead(root)(p);return p.endsWith(part)?Buffer.concat([b,Buffer.from('x')]):b;},pin,{name:'frontend-build'},true),/Integrity mismatch/);
 }
});
test('remote adapter denies unsafe path and oversize response, rejects redirect',async()=>{
 let called=false;await assert.rejects(boundedHTTPS('../secret',async()=>{called=true;}),/Unsafe/);assert.equal(called,false);
 const mocked=async(url,opts)=>{assert.match(url,/raw.githubusercontent.com\/Sumit-tech01\/buddy-skill/);assert.equal(opts.redirect,'error');return new Response('large',{headers:{'content-length':'200000'}});};
 await assert.rejects(boundedHTTPS(prefix+'index.json',mocked),/exceeds limit/);
});
test('CLI show and resolve are actual entrypoints and reject traversal or multiple selectors',()=>{
 const r=run('show','frontend-build');assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/name: frontend-build/);assert.equal(run('show','../README.md').status,1);
 assert.equal(JSON.parse(run('resolve','--name','domain-modeling').stdout).skills.length,1);
 assert.equal(run('resolve','--name','domain-modeling','--category','architecture').status,1);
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
 assert.equal(run('rollback','--target',dest).status,0);assert.deepEqual(fs.readFileSync(dest),legacy);assert.deepEqual(fs.readdirSync(p),['SKILL.md']);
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
