#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import crypto from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const namePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const error = message => { throw new Error(message); };
const read = p => fs.readFileSync(p);
function noLinks(p) {
  // Reject symbolic links/junctions anywhere in the selected path.
  const absolute = path.resolve(p);
  const { root: anchor } = path.parse(absolute);
  let current = anchor;
  for (const part of absolute.slice(anchor.length).split(path.sep).filter(Boolean)) {
    current = path.join(current, part);
    try {
      if (fs.lstatSync(current).isSymbolicLink()) error('Symbolic link not allowed: '+current);
    } catch (e) { if (e.code === 'ENOENT') break; throw e; }
  }
  return absolute;
}
function fileAt(p) {
  const safe = noLinks(p);
  if (!fs.lstatSync(safe).isFile()) error('Expected regular file: '+safe);
  return read(safe);
}
function catalog() {
  const raw = fileAt(path.join(root,'catalog.json'));
  const data = JSON.parse(raw.toString('utf8'));
  if (data.schema !== 1 || !Array.isArray(data.skills) || !data.skills.length) error('Invalid catalog schema');
  const names = new Set();
  for (const skill of data.skills) {
    if (!namePattern.test(skill.name) || !namePattern.test(skill.category) ||
        skill.path !== 'skills/'+skill.name+'/SKILL.md' || !/^[0-9a-f]{64}$/.test(skill.sha256) ||
        typeof skill.description !== 'string' || !skill.description || names.has(skill.name)) error('Invalid catalog entry');
    names.add(skill.name);
  }
  const router = fileAt(path.join(root,'router','SKILL.md')).toString('utf8');
  if (!router.includes('Catalog SHA-256: '+sha(raw))) error('Router catalog digest mismatch');
  return {data,router};
}
function skillText(skill) {
  const raw = fileAt(path.join(root,skill.path));
  if (sha(raw) !== skill.sha256) error('Skill digest mismatch: '+skill.name);
  const text = raw.toString('utf8');
  if (!text.startsWith('---\nname: '+skill.name+'\n') || !text.includes('\ndescription: ')) error('Invalid skill frontmatter');
  return text;
}
function parse(args, allowed) {
  const out = {pos:[]};
  for (let i=0;i<args.length;i++) {
    const key = args[i];
    if (!key.startsWith('-')) {out.pos.push(key);continue;}
    if (!allowed.includes(key) || key in out) error('Unexpected/duplicate option: '+key);
    if (key === '--dry-run') {out[key]=true;continue;}
    if (!args[i+1] || args[i+1].startsWith('-')) error('Missing value for '+key);
    out[key]=args[++i];
  }
  return out;
}
function install(args, router) {
  const a = parse(args,['--agent','--project','--target','--dry-run']);
  if (a.pos.length || (a['--target'] && (a['--agent'] || a['--project']))) error('Specify --target FILE or --agent AGENT --project DIR');
  let dest;
  if (a['--target']) dest = path.resolve(a['--target']);
  else {
    const paths={codex:'.agents/skills/buddy-skill/SKILL.md',claude:'.claude/skills/buddy-skill/SKILL.md'};
    if (!a['--project'] || !Object.hasOwn(paths,a['--agent'])) error('Choose codex or claude with explicit --project, or --target FILE');
    const project=noLinks(a['--project']);
    if(!fs.lstatSync(project).isDirectory()) error('Project must be an existing directory');
    dest=path.join(project,paths[a['--agent']]);
  }
  if (path.basename(dest)!=='SKILL.md') error('Target filename must be SKILL.md');
  noLinks(dest);
  if (fs.existsSync(dest)) {
    if(fileAt(dest).toString('utf8')===router) {console.log('Already installed: '+dest);return;}
    error('Conflicting file; no overwrite: '+dest);
  }
  if (a['--dry-run']) {console.log('Would install one router file: '+dest);return;}
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  noLinks(dest);
  // Exclusive create protects existing files even after preflight.
  fs.writeFileSync(dest,router,{flag:'wx',mode:0o644});
  console.log('Installed one router: '+dest);
}
function main() {
  const [command,...args]=process.argv.slice(2);
  if(!command || command==='--help' || command==='help') {
    console.log('buddy-skill list [--category NAME]\nbuddy-skill show NAME\nbuddy-skill validate\nbuddy-skill install --agent codex|claude --project DIR [--dry-run]\nbuddy-skill install --target PATH/SKILL.md [--dry-run]');
    return;
  }
  const {data,router}=catalog();
  if(command==='install') { install(args,router);return; }
  if(command==='list') {
    const a=parse(args,['--category']);
    if(a.pos.length) error('list takes no positional arguments');
    const selected=data.skills.filter(s=>!a['--category'] || s.category===a['--category']);
    if(!selected.length) error('Unknown category');
    for(const s of selected) console.log(s.name+'\t'+s.category+'\t'+s.description);
    return;
  }
  if(command==='show') {
    if(args.length!==1 || !namePattern.test(args[0])) error('Expected exactly one skill name');
    const selected=data.skills.find(s=>s.name===args[0]);
    if(!selected) error('Unknown skill: '+args[0]);
    process.stdout.write(skillText(selected));return;
  }
  if(command==='validate') {
    if(args.length) error('validate takes no arguments');
    for(const s of data.skills) skillText(s);
    const dirs=fs.readdirSync(path.join(root,'skills'),{withFileTypes:true});
    if(dirs.length!==data.skills.length || dirs.some(d=>!d.isDirectory() || !data.skills.some(s=>s.name===d.name))) error('Catalog and skill directories disagree');
    console.log('Validated '+data.skills.length+' skills in '+new Set(data.skills.map(s=>s.category)).size+' categories');return;
  }
  error('Unknown command: '+command);
}
try {main();} catch(e) {console.error('buddy-skill: '+e.message);process.exitCode=1;}
