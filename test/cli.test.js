import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const cli=path.join(root,'bin','buddy-skill.js');
const run=(...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});
const temp=t=>{const p=fs.mkdtempSync(path.join(os.tmpdir(),'buddy-skill-'));t.after(()=>fs.rmSync(p,{recursive:true,force:true}));return p;};
const catalog=JSON.parse(fs.readFileSync(path.join(root,'catalog.json'),'utf8'));
test('manifest validates and every skill appears in list',()=>{
  const r=run('validate');assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/Validated 20 skills/);
  assert.equal(run('list').stdout.trim().split('\n').length,catalog.skills.length);
});
test('list filters category and rejects unknown',()=>{
  const r=run('list','--category','frontend');assert.equal(r.status,0,r.stderr);assert.equal(r.stdout.trim().split('\n').length,2);assert.equal(run('list','--category','unknown').status,1);
});
test('show only requested skill and reject traversal',()=>{
  const r=run('show','frontend-build');assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/name: frontend-build/);assert.doesNotMatch(r.stdout,/name: backend/);assert.equal(run('show','../README.md').status,1);
});
test('explicit install dry-run does not write',t=>{
  const p=temp(t);const dst=path.join(p,'nested','SKILL.md');const r=run('install','--target',dst,'--dry-run');assert.equal(r.status,0,r.stderr);assert.equal(fs.existsSync(path.dirname(dst)),false);
});
test('Codex project install writes only one router and is idempotent',t=>{
  const p=temp(t);const r=run('install','--agent','codex','--project',p);assert.equal(r.status,0,r.stderr);
  const dir=path.join(p,'.agents','skills','buddy-skill');assert.deepEqual(fs.readdirSync(dir),['SKILL.md']);
  const content=fs.readFileSync(path.join(dir,'SKILL.md'),'utf8');assert.match(content,/Catalog SHA-256:/);assert.match(content,/Fetch only/);
  assert.match(run('install','--agent','codex','--project',p).stdout,/Already installed/);
});
test('Claude project adapter installs router only',t=>{
  const p=temp(t);const r=run('install','--agent','claude','--project',p);assert.equal(r.status,0,r.stderr);assert.deepEqual(fs.readdirSync(path.join(p,'.claude','skills','buddy-skill')),['SKILL.md']);
});
test('generic target conflicts stay unchanged',t=>{
  const p=temp(t), dst=path.join(p,'SKILL.md');fs.writeFileSync(dst,'existing');const r=run('install','--target',dst);assert.equal(r.status,1);assert.equal(fs.readFileSync(dst,'utf8'),'existing');
});
test('requires explicit target; rejects incompatible flags and unsafe filenames',()=>{
  assert.equal(run('install').status,1);assert.equal(run('install','--target','other.txt').status,1);assert.equal(run('install','--target','SKILL.md','--agent','codex').status,1);
});
test('symlink parent and symlink destination are refused',t=>{
  const p=temp(t), victim=path.join(p,'victim'), link=path.join(p,'link');fs.mkdirSync(victim);
  try{fs.symlinkSync(victim,link,process.platform==='win32'?'junction':'dir');}catch(e){t.skip('Symlink creation unavailable: '+e.code);return;}
  assert.equal(run('install','--target',path.join(link,'SKILL.md')).status,1);
  assert.deepEqual(fs.readdirSync(victim),[]);
  const real=path.join(victim,'target');fs.writeFileSync(real,'keep');
  try{fs.symlinkSync(real,path.join(p,'SKILL.md'),'file');}catch(e){t.skip('File symlink unavailable: '+e.code);return;}
  assert.equal(run('install','--target',path.join(p,'SKILL.md')).status,1);assert.equal(fs.readFileSync(real,'utf8'),'keep');
});
test('modified skill and catalog are rejected',t=>{
  const p=temp(t);for(const name of ['catalog.json','router','skills','bin','package.json'])fs.cpSync(path.join(root,name),path.join(p,name),{recursive:true});
  const staged=path.join(p,'bin','buddy-skill.js');fs.appendFileSync(path.join(p,'skills','frontend-build','SKILL.md'),'modified');
  assert.equal(spawnSync(process.execPath,[staged,'show','frontend-build'],{encoding:'utf8'}).status,1);
  fs.appendFileSync(path.join(p,'catalog.json'),' ');assert.equal(spawnSync(process.execPath,[staged,'list'],{encoding:'utf8'}).status,1);
});
