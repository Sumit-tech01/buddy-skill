#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import crypto from 'node:crypto';
import {sha,version,prefix,verifyIndex,verifyShard,readVerified,resolveSelection,boundedHTTPS,localRead,noLinks} from '../lib/catalog.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=localRead(root);
const fail=message=>{throw Error(message)};
const knownVersions=JSON.parse(fs.readFileSync(path.join(root,'router','versions.json'),'utf8'));
function regular(file){
 const safe=noLinks(file);if(!fs.lstatSync(safe).isFile())fail('Expected regular file: '+safe);return fs.readFileSync(safe);
}
function routerFor(v){
 const meta=knownVersions[v];if(!meta||!['0.1.0','0.2.0','0.3.0'].includes(v))fail('Unknown router version: '+v);
 const b=regular(path.join(root,'router','versions',v,'SKILL.md'));if(sha(b)!==meta.sha256)fail('Router digest mismatch: '+v);return b;
}
function indexHash(){
 const r=routerFor(version).toString('utf8');
 const m=r.match(/^Index SHA-256: ([0-9a-f]{64})$/m);if(!m)fail('Router lacks index pin');
 if(sha(regular(path.join(root,'router','SKILL.md')))!==knownVersions[version].sha256)fail('Current router differs from archived version');
 return m[1];
}
function parse(args,allowed){
 const out={pos:[]};
 for(let i=0;i<args.length;i++){
  const key=args[i];if(!key.startsWith('-')){out.pos.push(key);continue;}
  if(!allowed.includes(key)||key in out)fail('Unexpected/duplicate option: '+key);
  if(key==='--dry-run'){out[key]=true;continue;}
  if(!args[i+1]||args[i+1].startsWith('-'))fail('Missing value for '+key);out[key]=args[++i];
 }return out;
}
function selection(args){
 const a=parse(args,['--name','--category','--task']);
 if(a.pos.length||['--name','--category','--task'].filter(k=>a[k]).length!==1)fail('Specify exactly one --name, --category or --task');
 return {name:a['--name'],category:a['--category'],task:a['--task']};
}
function destination(a){
 if(a.pos.length||(a['--target']&&(a['--agent']||a['--project'])))fail('Specify --target FILE or --agent AGENT --project DIR');
 if(a['--target']){
  const dest=noLinks(a['--target']);if(path.basename(dest)!=='SKILL.md')fail('Target filename must be SKILL.md');return dest;
 }
 const paths={codex:'.agents/skills/buddy-skill/SKILL.md',claude:'.claude/skills/buddy-skill/SKILL.md'};
 if(!a['--project']||!Object.hasOwn(paths,a['--agent']))fail('Choose codex or claude with explicit --project, or --target FILE');
 const project=noLinks(a['--project']);if(!fs.lstatSync(project).isDirectory())fail('Project must be an existing directory');
 return noLinks(path.join(project,paths[a['--agent']]));
}
function save(command,args){
 const a=parse(args,['--agent','--project','--target','--dry-run']);
 const dest=destination(a),to=command==='rollback'?'0.2.0':version,target=routerFor(to);
 if(!fs.existsSync(dest)){
  if(command!=='install')fail('No installed router to '+command);
  if(a['--dry-run']){console.log('Would install one router file: '+dest);return;}
  fs.mkdirSync(path.dirname(dest),{recursive:true});noLinks(dest);fs.writeFileSync(dest,target,{flag:'wx',mode:0o644});console.log('Installed one router: '+dest);return;
 }
 const before=regular(dest),beforeHash=sha(before);
 if(beforeHash===sha(target)){console.log('Already installed: '+dest);return;}
 if(command==='install')fail('Conflicting file; no overwrite: '+dest);
 const from=Object.keys(knownVersions).find(v=>knownVersions[v].sha256===beforeHash);
 if(!from||(command==='rollback'&&from!==version))fail('Unknown or modified installed router; no overwrite');
 if(a['--dry-run']){console.log('Would '+command+' '+from+' -> '+to+': '+dest);return;}
 // Work in the same directory and replace atomically only after another exact-content check.
 // This is not protection against an adversarial concurrent filesystem writer.
 const temp=path.join(path.dirname(dest),'.buddy-router-'+crypto.randomBytes(12).toString('hex')+'.tmp');
 try{
  fs.writeFileSync(temp,target,{flag:'wx',mode:0o644});
  if(sha(regular(dest))!==beforeHash)fail('Installed router changed during operation');
  noLinks(temp);noLinks(dest);fs.renameSync(temp,dest);
 }finally{try{fs.unlinkSync(temp);}catch(e){if(e.code!=='ENOENT')throw e;}}
 console.log(command+' completed: '+from+' -> '+to+' '+dest);
}
async function list(args){
 const a=parse(args,['--category']);if(a.pos.length)fail('list takes no positional arguments');
 const index=verifyIndex(JSON.parse(await readVerified(read,prefix+'index.json',indexHash())));
 const selected=index.shards.filter(s=>!a['--category']||s.category===a['--category']);if(!selected.length)fail('Unknown category');
 for(const descriptor of selected){const shard=verifyShard(JSON.parse(await readVerified(read,descriptor.path,descriptor.sha256)),descriptor);for(const s of shard.skills)console.log(s.name+'\t'+s.category+'\t'+s.description);}
}
function discover(args){
 const a=parse(args,['--source','--name']);if(a.pos.length)fail('discover takes no positional arguments');
 const data=JSON.parse(regular(path.join(root,'versions/0.3.0/sources.json')));
 let count=0;
 for(const repo of data.repositories){
  if(a['--source']&&!repo.repository.toLowerCase().includes(a['--source'].toLowerCase()))continue;
  for(const p of repo.reference_only_paths){
   if(a['--name']&&!p.toLowerCase().includes(a['--name'].toLowerCase()))continue;
   console.log(repo.repository+'\t'+p+'\tREFERENCE ONLY'); count++;
  }
 }
 console.error(count+' reference-only matches; not installed or enabled');
}
async function validate(){
 const index=verifyIndex(JSON.parse(await readVerified(read,prefix+'index.json',indexHash())));
 for(const d of index.shards){
  const shard=verifyShard(JSON.parse(await readVerified(read,d.path,d.sha256)),d);
  for(const s of shard.skills){
   await resolveSelection(read,indexHash(),{name:s.name},true);
   const notice=await readVerified(read,s.source.notice,s.source.notice_sha256);
   const blob=crypto.createHash('sha1').update(Buffer.from('blob '+notice.length+'\0')).update(notice).digest('hex');
   if(blob!==s.source.license_blob_sha)fail('Upstream license blob mismatch');
  }
 }
 const old2=routerFor('0.2.0').toString('utf8'),idx2=regular(path.join(root,'versions/0.2.0/index.json'));
 if(!old2.includes('Index SHA-256: '+sha(idx2)))fail('V0.2 index digest mismatch');
 for(const d of JSON.parse(idx2).shards){const sh=regular(path.join(root,d.path));if(sha(sh)!==d.sha256)fail('V0.2 shard digest mismatch');for(const s of JSON.parse(sh).skills){if(sha(regular(path.join(root,s.path)))!==s.sha256)fail('V0.2 skill digest mismatch');}}
 const old=routerFor('0.1.0').toString('utf8'),oldData=regular(path.join(root,'catalog.json'));
 if(!old.includes('Catalog SHA-256: '+sha(oldData)))fail('Legacy catalog digest mismatch');
 for(const s of JSON.parse(oldData).skills){if(sha(regular(path.join(root,s.path)))!==s.sha256)fail('Legacy skill integrity mismatch');}
 console.log('Validated '+index.skill_count+' skills in '+index.shards.length+' categories; legacy V0.1 and V0.2 catalogs preserved');
}
async function main(){
 const [cmd,...args]=process.argv.slice(2);
 if(!cmd||['--help','help'].includes(cmd)){console.log('buddy-skill list [--category NAME]\nbuddy-skill discover [--source TEXT] [--name TEXT]\nbuddy-skill show NAME\nbuddy-skill resolve --name NAME|--category NAME|--task TEXT\nbuddy-skill fetch --name NAME|--category NAME|--task TEXT\nbuddy-skill validate\nbuddy-skill install|update|rollback --agent codex|claude --project DIR [--dry-run]\nbuddy-skill install|update|rollback --target PATH/SKILL.md [--dry-run]');return;}
 if(['install','update','rollback'].includes(cmd)){save(cmd,args);return;}
 if(cmd==='list'){await list(args);return;}
 if(cmd==='discover'){discover(args);return;}
 if(cmd==='validate'){if(args.length)fail('validate takes no arguments');await validate();return;}
 if(cmd==='show'){
  if(args.length!==1)fail('Expected exactly one skill name');
  const r=await resolveSelection(read,indexHash(),{name:args[0]},true);process.stdout.write(r.bodies[0].text);return;
 }
 if(cmd==='resolve'||cmd==='fetch'){
  const s=selection(args), r=await resolveSelection(cmd==='fetch'?boundedHTTPS:read,indexHash(),s,cmd==='fetch');
  if(cmd==='resolve')console.log(JSON.stringify(r,null,2));else for(const b of r.bodies)process.stdout.write(b.text+'\n');
  return;
 }
 fail('Unknown command: '+cmd);
}
try{await main();}catch(e){console.error('buddy-skill: '+e.message);process.exitCode=1;}
