# Buddy Skill

A **one-file skill router** for AI-assisted engineering work. The public GitHub repository keeps the original skill catalog; each agent/project installs just one small `SKILL.md`. When a task needs a workflow, the router requests compact metadata and reads only relevant, integrity-checked instructions.

**V0.1.0:** 20 original skills across 13 categories. No external runtime dependencies for the developer CLI. No model or hosted service is included.

## Install the router (not the catalog)

### One command without cloning (POSIX shell)

Run from the intended project directory. This command fetches the single Markdown file, checks the pinned digest, and creates one file exclusively; it does not execute downloaded content. Replace the directory argument with `.claude/skills/buddy-skill/SKILL.md` for Claude Code. The command requires Node.js 20+ and network access.

```sh
node -e 'const f=require("fs"),p=require("path"),c=require("crypto"); (async()=>{const dst=p.resolve(process.argv[1]),parts=dst.slice(p.parse(dst).root.length).split(p.sep);let cur=p.parse(dst).root; for(const part of parts){cur=p.join(cur,part);try{if(f.lstatSync(cur).isSymbolicLink())throw Error("Symlink refused");}catch(e){if(e.code==="ENOENT")break;throw e;}}const r=await fetch("https://raw.githubusercontent.com/Sumit-tech01/buddy-skill/main/router/SKILL.md",{redirect:"error"});if(!r.ok)throw Error("Download failed "+r.status);const b=Buffer.from(await r.arrayBuffer());if(c.createHash("sha256").update(b).digest("hex")!=="20efca8174882723198f238185abea5d51d1829f220352280afb440ae8c2b168")throw Error("Digest mismatch");f.mkdirSync(p.dirname(dst),{recursive:true});f.writeFileSync(dst,b,{flag:"wx"});console.log("Installed one router: "+dst)})().catch(e=>{console.error(e.message);process.exitCode=1})' .agents/skills/buddy-skill/SKILL.md
```

Use the checkout-based installer if your shell does not support the quoted command. It was tested on Linux/Node; macOS Intel and Windows are intended portable targets but not separately verified. The direct download is pinned to an exact digest and fails on any unexpected router content; for upgrades, review the new version and reinstall deliberately.

### Optional local checkout

Optional maintainer workflow: use Node.js 20+ and a public source checkout if you need to inspect or develop the catalog locally. Normal agent installation does not require cloning:
```sh
git clone https://github.com/Sumit-tech01/buddy-skill.git
cd buddy-skill
node bin/buddy-skill.js install --agent codex --project /absolute/path/to/project --dry-run
node bin/buddy-skill.js install --agent codex --project /absolute/path/to/project
```
For Claude Code, replace `codex` with `claude`. The Codex adapter places one file at `.agents/skills/buddy-skill/SKILL.md`; the Claude adapter uses `.claude/skills/buddy-skill/SKILL.md`. Other agents can use `--target /absolute/path/to/buddy-skill/SKILL.md` and register that directory according to the host's own documentation. Re-running an identical install is harmless; a different existing file or symlink is rejected. No global settings, code execution or dependency installation is performed.

## Use

Ask your agent `Use Buddy Skill frontend`, `Use Buddy Skill repro-first`, or `Use Buddy Skill testing for this change`. If your agent supports invocation by its registered skill name, `/buddy-skill frontend` may route the same request. Slash handling is host-specific, not a universal command.

The catalog lives on GitHub. The router verifies its SHA-256, chooses the smallest useful set of workflows, verifies selected skill content, and applies them under existing permission boundaries. Explicit category requests can be resolved in batches; the catalog content remains remote. A host must be able to fetch raw HTTPS and verify bytes with a trusted hashing tool for remote use. Without those capabilities, the router reports that it cannot verify the skill and does not pretend to load it. No external scripts or tools are executed.

## Local CLI for maintainers

```sh
node bin/buddy-skill.js list
node bin/buddy-skill.js list --category ai-agents
node bin/buddy-skill.js show repro-first
node bin/buddy-skill.js validate
npm test
```

The CLI reads a local source checkout for inspection, integrity checks and one-file installation only. It never bulk installs skill files. To get the `buddy-skill` command in your shell, optionally use `npm link` from the checkout (requires local npm and may modify your global package link configuration). No package registry distribution is published.

## Catalog

| Category | Skills |
|---|---|
| ai-agents | [tool-calling-agent](skills/tool-calling-agent/SKILL.md), [retrieval-evaluation](skills/retrieval-evaluation/SKILL.md) |
| architecture | [architecture-review](skills/architecture-review/SKILL.md) |
| automation | [workflow-design](skills/workflow-design/SKILL.md) |
| backend | [api-contract](skills/api-contract/SKILL.md), [database-migration](skills/database-migration/SKILL.md) |
| ci-cd | [pipeline-reliability](skills/pipeline-reliability/SKILL.md) |
| debugging | [repro-first](skills/repro-first/SKILL.md) |
| defensive-security | [secure-review](skills/secure-review/SKILL.md), [malware-analysis-hygiene](skills/malware-analysis-hygiene/SKILL.md) |
| documentation | [technical-docs](skills/technical-docs/SKILL.md), [engineering-report](skills/engineering-report/SKILL.md) |
| frontend | [frontend-build](skills/frontend-build/SKILL.md), [frontend-motion](skills/frontend-motion/SKILL.md) |
| integrations | [whatsapp-agent-integration](skills/whatsapp-agent-integration/SKILL.md) |
| mobile | [mobile-app](skills/mobile-app/SKILL.md) |
| quality | [accessibility-audit](skills/accessibility-audit/SKILL.md), [performance-budget](skills/performance-budget/SKILL.md) |
| testing | [regression-testing](skills/regression-testing/SKILL.md), [release-qa](skills/release-qa/SKILL.md) |

## Security, quality and scope

- Original starter instructions only; not a collection of every skill on the internet. No private agent instructions or third-party bundles.
- No offensive malware, exploitation, credential collection, automatic downloads of external code or autonomous deployment. Defensive security skills support authorized review and evidence-based safety.
- Instructions are not new model training or abilities. Quality depends on the host's model, tools, permissions, and actual verification. Metadata, router, and selected text still consume tokens; on-demand loading reduces unnecessary context, not all token cost.
- A hash detects unexpected content relative to the installed router; it is not a signature or proof that a repository maintainer is trustworthy. Review the source before installation. Do not install into untrusted paths or concurrent hostile filesystem environments.
- Skill format references: [Agent Skills specification](https://agentskills.io/specification), [Codex skills workflow](https://developers.openai.com/blog/eval-skills), [Claude Code skills](https://code.claude.com/docs/en/skills). All catalog prose is original.
- Public source starter. A reuse license has not yet been selected; public visibility alone does not establish an open-source license.

## Contribute

Propose a focused skill name, category, action-oriented description, clear boundaries, workflow and completion evidence. Add a unique `skills/<name>/SKILL.md` entry and update the catalog hash and router digest together. Run validation and tests before requesting review.

## High-star expansion research

The [reference-only source index](catalog/sources.json) records 13 high-interest GitHub source repositories and their approximate star counts as observed on 27 December 2026. These are discovery candidates, not installed or active skills. Stars indicate interest, not quality, security or suitability. Review exact source revision, individual license and attribution conditions, task quality, safety and reproducible behavior before selecting any external skill. No automatic cloning, copying or execution occurs. The router does not read this reference index.
