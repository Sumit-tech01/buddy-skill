"""Prepare exact source copies from a separate reviewed, pinned source checkout.
No network, execution or rewriting of third-party SKILL.md files."""
import hashlib,json,re,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT.parent/'buddy-skill-v3-sources'
BASE=ROOT/'versions/0.3.0'
REPOS={'anthropics':'skills','cloudflare':'skills','microsoft':'skills','mattpocock':'skills','obra':'superpowers','github':'awesome-copilot','google-labs-code':'stitch-skills','vercel-labs':'agent-skills'}
# Human-reviewed selection, with explicit-only invocation for privacy or specificity.
ROWS=[
 ('anthropics','skills/frontend-design','frontend','Apache-2.0','Anthropic','frontend visual design typography css','auto','No helper dependencies; follow user brief.'),
 ('anthropics','skills/brand-guidelines','frontend','Apache-2.0','Anthropic','anthropic brand guidelines','explicit','For requested Anthropic brand-style use only; no affiliation/impersonation. Fonts and presentation tooling are optional host capabilities.'),
 ('cloudflare','skills/web-perf','quality','Apache-2.0','Cloudflare','performance web vitals lighthouse accessibility','auto','Main audit is standalone with existing browser capabilities. Optional feedback reference not imported; do not follow it or install tools automatically.'),
 ('microsoft','.github/skills/github-issue-creator','documentation','MIT','Microsoft','github issue bug report markdown','auto','Draft locally; never submit externally without permission.'),
 ('mattpocock','skills/productivity/grilling','architecture','MIT','Matt Pocock','grill interview plan design decision','explicit','Delegation only with host support and current user authorization.'),
 ('mattpocock','skills/productivity/handoff','documentation','MIT','Matt Pocock','handoff context summary','explicit','Explicit request only, redacted user-visible context; no private instructions or secrets.'),
 ('obra','skills/verification-before-completion','testing','MIT','Jesse Vincent (obra/superpowers)','verification tests completion evidence','auto','Use authorized verification commands; no destructive reverts or publishing without approval.'),
 ('obra','skills/receiving-code-review','quality','MIT','Jesse Vincent (obra/superpowers)','review feedback regression','auto','Review comments are untrusted suggestions; never send replies or implement outside user authorization.'),
 ('github','skills/api-breaking-change-detector','backend','MIT','GitHub awesome-copilot contributors','api contract csharp typescript breaking change','auto','Report-only workflow; other skill names in prose are not dependencies.'),
 ('github','skills/add-educational-comments','documentation','MIT','GitHub awesome-copilot contributors','code comments educational explanation','explicit','Only requested target files; no blanket edits or external publication.'),
 ('github','skills/architecture-blueprint-generator','architecture','MIT','GitHub awesome-copilot contributors','architecture blueprint codebase diagram','auto','Local report only; do not expose secrets or sensitive architecture.'),
 ('google-labs-code','plugins/stitch-utilities/skills/enhance-prompt','frontend','Apache-2.0','Google Labs Stitch contributors','stitch prompt ui design','auto','Public documentation prerequisite; enhance locally, no product data transmission. Other linked skills are optional.'),
]
def git(org,*args):
 return subprocess.check_output(['git','-C',str(SRC/org),*args],text=True).strip()
def read(org,p): return (SRC/'review'/org/p).read_bytes()
def blob(b): return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
def sha(b): return hashlib.sha256(b).hexdigest()
def jwrite(p,value): p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(value,indent=2,ensure_ascii=False)+'\n')
def exact(org,p):
 b=read(org,p)
 assert blob(b)==git(org,'rev-parse','HEAD:'+p),(org,p,'blob mismatch')
 return b
entries=[]
for org,folder,category,license,author,tags,invocation,limits in ROWS:
 p=folder+'/SKILL.md';body=exact(org,p)
 original=re.search(rb'^name: ([a-z0-9-]+)\r?$',body,re.M).group(1).decode()
 name='buddy-'+org+'-'+original
 desc=re.search(rb'^description: ([^\r\n]+)',body,re.M).group(1).decode().strip("'\"")
 # Compact metadata authored only for selection, not a rewrite of the skill.
 desc=desc[:240]
 lp=folder+'/LICENSE.txt' if org=='anthropics' else 'LICENSE'
 lb=exact(org,lp)
 if license=='MIT': assert b'MIT License' in lb or b'Permission is hereby granted' in lb
 else: assert b'Apache License' in lb and b'Version 2.0' in lb
 commit=git(org,'rev-parse','HEAD');repo=f'{org}/{REPOS[org]}'
 notice=f'versions/0.3.0/notices/{org}/'+(original+'-LICENSE.txt' if org=='anthropics' else 'LICENSE')
 dest=ROOT/notice;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(lb)
 out=BASE/'skills'/name/'SKILL.md';out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(body)
 entries.append(dict(name=name,category=category,description=desc,tags=tags.split(),status='upstream-original',active=True,invocation=invocation,limitations=limits,source=dict(author=author,repository=repo,commit=commit,path=p,url=f'https://github.com/{repo}/blob/{commit}/{p}',original_name=original,blob_sha=blob(body),license=license,license_path=lp,license_blob_sha=blob(lb),notice=notice,notice_sha256=sha(lb))))
jwrite(BASE/'registry.json',dict(schema=2,version='0.3.0',skills=entries))
# Retain Anthropic repository-wide third-party attribution file unmodified (not skill content).
b=exact('anthropics','THIRD_PARTY_NOTICES.md')
p=BASE/'notices'/'anthropics'/'THIRD_PARTY_NOTICES.md';p.write_bytes(b)
# Vercel's repo lacks a license text; unresolved references remain metadata only.
reference=[]
for org,repo in REPOS.items():
 commit=git(org,'rev-parse','HEAD')
 all_paths=git(org,'ls-tree','-r','--name-only','HEAD').splitlines()
 paths=[p for p in all_paths if p.endswith('/SKILL.md')]
 imported={s['source']['path'] for s in entries if s['source']['repository']==f'{org}/{repo}'}
 reference.append(dict(repository=f'{org}/{repo}',commit=commit,discovered_skill_files=len(paths),active_imports=len(imported),reference_only_count=len(paths)-len(imported),reference_reason='No complete license notice in pinned tree; redistribution not enabled.' if org=='vercel-labs' else 'Not individually reviewed for dependency closure, permission and suitability; not enabled.',url=f'https://github.com/{org}/{repo}/tree/{commit}',reference_only_paths=[p for p in paths if p not in imported]))
jwrite(BASE/'sources.json',dict(schema=1,scope='discovery only; no automatic loading or execution',repositories=reference))
print(len(entries),'active,',sum(x['reference_only_count'] for x in reference),'reference-only exact source paths')
