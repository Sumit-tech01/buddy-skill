import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
export const sha = buffer=>crypto.createHash('sha256').update(buffer).digest('hex');
export const baseURL='https://raw.githubusercontent.com/Sumit-tech01/buddy-skill/main/';
export const version='0.3.0';
export const prefix='versions/'+version+'/';
const safe=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const hex=/^[0-9a-f]{64}$/;
const fail=m=>{throw Error(m)};
const validName=n=>typeof n==='string' && safe.test(n);
const validHash=h=>typeof h==='string' && hex.test(h);
const arr=x=>Array.isArray(x);
const words=s=>new Set(String(s).toLowerCase().match(/[a-z0-9]+/g)||[]);
const score=(terms,tags)=>[...new Set(tags.flatMap(t=>[...words(t)]))].reduce((n,w)=>n+Number(terms.has(w)),0);
export function verifyIndex(data){
 if(data.schema!==2||data.version!==version||!arr(data.shards)||!data.shards.length) fail('Invalid versioned index');
 const cats=new Set(), names=new Set();
 for(const s of data.shards){
  if(!validName(s.category)||cats.has(s.category)||s.path!==prefix+'shards/'+s.category+'.json'||!validHash(s.sha256)||!arr(s.names)||!s.names.length||!arr(s.tags)||s.tags.some(t=>typeof t!=='string')) fail('Invalid shard descriptor');
  cats.add(s.category);
  for(const n of s.names){if(!validName(n)||names.has(n)) fail('Duplicate/invalid name: '+n);names.add(n);}
 }
 if(data.skill_count!==names.size) fail('Skill count mismatch');
 return data;
}
export function verifyShard(data,descriptor){
 if(data.schema!==2||data.version!==version||data.category!==descriptor.category||!arr(data.skills)||data.skills.length!==descriptor.names.length) fail('Invalid shard');
 const seen=new Set();
 for(const s of data.skills){
  if(!validName(s.name)||seen.has(s.name)||!descriptor.names.includes(s.name)||s.category!==descriptor.category||
    s.path!==prefix+'skills/'+s.name+'/SKILL.md'||!validHash(s.sha256)||typeof s.description!=='string'||!s.description||!arr(s.tags)||s.tags.some(t=>typeof t!=='string')||
    s.status!=='upstream-original' || !['auto','explicit'].includes(s.invocation) || typeof s.limitations!=='string'||s.active!==true) fail('Invalid skill entry');
  const t=s.source, h40=/^[0-9a-f]{40}$/;
  if(!t||typeof t.author!=='string'||!t.author||!/^[-a-zA-Z0-9.]+\/[-a-zA-Z0-9.]+$/.test(t.repository)||!h40.test(t.commit)||!h40.test(t.blob_sha)||!h40.test(t.license_blob_sha)||!validName(t.original_name)||!s.name.endsWith('-'+t.original_name)||!s.name.startsWith('buddy-'+t.repository.split('/')[0]+'-')||!['MIT','Apache-2.0'].includes(t.license)||!validHash(t.notice_sha256)||!/^versions\/0\.3\.0\/notices\/[a-z-]+\/[A-Za-z0-9.-]+$/.test(t.notice)||typeof t.path!=='string'||!t.path.endsWith('/SKILL.md')||t.path.split('/').some(x=>x==='..'||x==='')||t.url!=='https://github.com/'+t.repository+'/blob/'+t.commit+'/'+t.path) fail('Missing/invalid upstream provenance');
  seen.add(s.name);
 }
 return data;
}
export function selectShard(index,selection){
 if(selection.name){if(!validName(selection.name))fail('Invalid skill name');const s=index.shards.find(s=>s.names.includes(selection.name));if(!s)fail('Unknown skill: '+selection.name);return s;}
 if(selection.category){if(!validName(selection.category))fail('Invalid category');const s=index.shards.find(s=>s.category===selection.category);if(!s)fail('Unknown category: '+selection.category);return s;}
 const terms=words(selection.task);
 const ranked=index.shards.map(s=>({s,n:score(terms,s.tags)})).sort((a,b)=>b.n-a.n);
 if(!ranked.length||ranked[0].n===0)fail('No matching category; specify --name or --category');
 const ties=ranked.filter(x=>x.n===ranked[0].n);if(ties.length>1)fail('Ambiguous categories: '+ties.map(x=>x.s.category).join(', ')+'; choose --category or --name');
 return ranked[0].s;
}
export function selectSkills(shard,selection){
 if(selection.name){const s=shard.skills.find(s=>s.name===selection.name);if(!s)fail('Shard missing skill');return [s];}
 if(selection.category){const selected=shard.skills.filter(s=>s.invocation==='auto');if(!selected.length)fail('Category has explicit-only skills; choose --name');return selected;}
 
 const terms=words(selection.task),ranked=shard.skills.filter(s=>s.invocation==='auto').map(s=>({s,n:score(terms,s.tags)})).sort((a,b)=>b.n-a.n);
 if(!ranked.length||ranked[0].n===0)fail('No exact skill match; choose a name');
 const ties=ranked.filter(x=>x.n===ranked[0].n);if(ties.length>1)fail('Ambiguous skills: '+ties.map(x=>x.s.name).join(', ')+'; choose --name');
 return [ranked[0].s];
}
export async function boundedHTTPS(relative,fetcher=fetch){
 if(!relative.startsWith(prefix)||!/^versions\/0\.3\.0\/(?:index\.json|shards\/[a-z0-9-]+\.json|skills\/[a-z0-9-]+\/SKILL\.md)$/.test(relative))fail('Unsafe remote path');
 const response=await fetcher(baseURL+relative,{redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!response.ok)fail('Remote request failed: HTTP '+response.status);
 const declared=Number(response.headers.get('content-length')||0);
 if(declared>131072)fail('Remote object exceeds limit');
 const reader=response.body.getReader(); const chunks=[];let size=0;
 try{for(;;){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>131072){await reader.cancel();fail('Remote object exceeds limit');}chunks.push(Buffer.from(value));}}finally{reader.releaseLock();}
 return Buffer.concat(chunks);
}
export async function readVerified(read,relative,expected){
 const bytes=await read(relative);
 if(!Buffer.isBuffer(bytes)||bytes.length>131072||sha(bytes)!==expected)fail('Integrity mismatch: '+relative);
 return bytes;
}
export async function resolveSelection(read,indexHash,selection,includeBodies=false){
 const index=verifyIndex(JSON.parse(await readVerified(read,prefix+'index.json',indexHash)));
 const descriptor=selectShard(index,selection);
 const shard=verifyShard(JSON.parse(await readVerified(read,descriptor.path,descriptor.sha256)),descriptor);
 const skills=selectSkills(shard,selection);
 if(!includeBodies)return {category:descriptor.category,skills};
 const bodies=[];
 for(const s of skills){const bytes=await readVerified(read,s.path,s.sha256),text=bytes.toString('utf8');
  if(!text.startsWith('---\nname: '+s.source.original_name+'\n')||!text.includes('\ndescription: '))fail('Invalid original skill metadata: '+s.name);
  const blob=crypto.createHash('sha1').update(Buffer.from('blob '+bytes.length+'\0')).update(bytes).digest('hex');
  if(blob!==s.source.blob_sha)fail('Upstream blob mismatch: '+s.name);
  bodies.push({name:s.name,text});}
 return {category:descriptor.category,skills,bodies};
}
export function noLinks(p){
 const absolute=path.resolve(p),{root:anchor}=path.parse(absolute);let current=anchor;
 for(const part of absolute.slice(anchor.length).split(path.sep).filter(Boolean)){
  current=path.join(current,part);try{if(fs.lstatSync(current).isSymbolicLink())fail('Symbolic link not allowed: '+current);}catch(e){if(e.code==='ENOENT')break;throw e;}
 }
 return absolute;
}
export function localRead(root) {return async rel=>{const p=noLinks(path.join(root,rel));if(!p.startsWith(path.resolve(root)+path.sep)||!fs.lstatSync(p).isFile())fail('Unsafe source path: '+rel);return fs.readFileSync(p);};}
