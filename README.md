# Buddy Skill

One-file router for AI-assisted engineering. The skills stay in this public repository; an agent installs only one small Markdown file and retrieves relevant, integrity-checked skill instructions on demand.

**V0.2.0:** 51 active workflows in 13 categories: 48 original instructions and 3 reviewed standalone MIT adaptations. 13 high-star source repositories are recorded as research references, not automatically enabled. No registry package, paid API or AI model is included.

## One-file install without cloning (POSIX shell)

Run from the intended project directory, with Node.js 20+ and network access. The command retrieves one Markdown file, checks its digest and writes exclusively. It does not evaluate downloaded text as code. For Claude Code replace the final path with `.claude/skills/buddy-skill/SKILL.md`.

```sh
node -e 'const f=require("fs"),p=require("path"),c=require("crypto"); (async()=>{const dst=p.resolve(process.argv[1]),parts=dst.slice(p.parse(dst).root.length).split(p.sep);let cur=p.parse(dst).root; for(const part of parts){cur=p.join(cur,part);try{if(f.lstatSync(cur).isSymbolicLink())throw Error("Symlink refused");}catch(e){if(e.code==="ENOENT")break;throw e;}}const r=await fetch("https://raw.githubusercontent.com/Sumit-tech01/buddy-skill/main/router/SKILL.md",{redirect:"error"});if(!r.ok)throw Error("Download failed "+r.status);const b=Buffer.from(await r.arrayBuffer());if(c.createHash("sha256").update(b).digest("hex")!=="acfeff56af93f083d3d08961ae659f358599cec7c75bf566ced9f42fc9ee8d99")throw Error("Digest mismatch");f.mkdirSync(p.dirname(dst),{recursive:true});f.writeFileSync(dst,b,{flag:"wx"});console.log("Installed one router: "+dst)})().catch(e=>{console.error(e.message);process.exitCode=1})' .agents/skills/buddy-skill/SKILL.md
```

Existing files are never overwritten by this one-command installer. If it fails because a different router is installed, use the explicit safe update below; do not delete user edits. Linux/Node direct install is tested; macOS Intel and Windows are intended targets, not separate runtime verification. Hosts differ in available network and hashing tools.

## Use the router

Ask the agent **Use Buddy Skill repro-first**, **Use Buddy Skill frontend**, or **Use Buddy Skill for a webhook contract**. Where the host supports skill invocation, `/buddy-skill frontend` may work; it is not a universal slash command.

The router reads the small pinned version index, only the chosen category shard and only selected Markdown. Exact name selects one unique entry. A category request can access that pack; task matching uses relevance and asks when ambiguous. Task text stays local, not in outbound URLs. Catalog reads are data only and remote content cannot extend permissions or execute scripts.

### Integrity and versions

- [V0.2 index](versions/0.2.0/index.json) is SHA-256 pinned in the [router](router/SKILL.md). Each category shard pins every skill file. Digest mismatch, unauthorized network, or missing verification capability fail closed; normal expertise may continue explicitly without Buddy Skill.
- V0.1 remains intact: original [catalog](catalog.json), [skills](skills/) and [archived router](router/versions/0.1.0/SKILL.md). Updates are explicit; old routers continue reading their existing pinned paths. Hashes are integrity checks relative to a trusted installed router, not signatures or automatic trust.
- No automatic bulk copy, cache, code execution, paid service, or secret access. Never bypass host policies. A versioned path is protected by its expected digest, not a guarantee that a Git branch is immutable.

## Optional developer CLI and safe migration

Only source maintainers need a local clone; regular agents use the one-file install above.

```sh
git clone https://github.com/Sumit-tech01/buddy-skill.git
cd buddy-skill
node bin/buddy-skill.js list --category frontend
node bin/buddy-skill.js show repro-first
node bin/buddy-skill.js resolve --name domain-modeling
node bin/buddy-skill.js resolve --task "whatsapp messaging webhook agent"
node bin/buddy-skill.js fetch --name repro-first
node bin/buddy-skill.js fetch --category frontend
node bin/buddy-skill.js install --agent codex --project /absolute/project --dry-run
node bin/buddy-skill.js install --agent codex --project /absolute/project
node bin/buddy-skill.js update --agent codex --project /absolute/project
node bin/buddy-skill.js rollback --agent codex --project /absolute/project
node bin/buddy-skill.js validate
npm test
```

Use `--agent claude` or `--target /absolute/path/buddy-skill/SKILL.md` for an explicit generic file. Codex and Claude project paths follow their documented locations. The local CLI verifies known router bytes, rejects symlink paths and conflicting edits, and updates/rolls back through a temporary same-directory file only when the installed content matches a known version. No extra backup or skill files remain installed. It cannot protect against malicious concurrent filesystem writers; operate in a trusted project directory.

`resolve` is deterministic local metadata matching; `fetch` requests only index, shard and chosen bodies through bounded HTTPS with no redirects. It prints Markdown, never executes it and does not install or cache. Explicit `--category` fetches all entries of only that category. Ambiguous tasks return a choice instead of broad loading. Per-host AI quality or model token savings are not guaranteed.

## Original and reviewed skill catalog

| Category | Active workflows |
|---|---|
| ai-agents | [agent-evaluation](versions/0.2.0/skills/agent-evaluation/SKILL.md), [prompt-boundaries](versions/0.2.0/skills/prompt-boundaries/SKILL.md), [retrieval-evaluation](versions/0.2.0/skills/retrieval-evaluation/SKILL.md), [tool-calling-agent](versions/0.2.0/skills/tool-calling-agent/SKILL.md), [voice-agent-latency](versions/0.2.0/skills/voice-agent-latency/SKILL.md) |
| architecture | [architecture-review](versions/0.2.0/skills/architecture-review/SKILL.md), [domain-modeling](versions/0.2.0/skills/domain-modeling/SKILL.md), [observability-plan](versions/0.2.0/skills/observability-plan/SKILL.md), [reliability-budget](versions/0.2.0/skills/reliability-budget/SKILL.md), [tenancy-isolation](versions/0.2.0/skills/tenancy-isolation/SKILL.md) |
| automation | [human-review-queue](versions/0.2.0/skills/human-review-queue/SKILL.md), [scheduled-digest](versions/0.2.0/skills/scheduled-digest/SKILL.md), [workflow-design](versions/0.2.0/skills/workflow-design/SKILL.md) |
| backend | [api-contract](versions/0.2.0/skills/api-contract/SKILL.md), [background-jobs](versions/0.2.0/skills/background-jobs/SKILL.md), [data-query-review](versions/0.2.0/skills/data-query-review/SKILL.md), [database-migration](versions/0.2.0/skills/database-migration/SKILL.md), [webhook-contract](versions/0.2.0/skills/webhook-contract/SKILL.md) |
| ci-cd | [ci-failure-triage](versions/0.2.0/skills/ci-failure-triage/SKILL.md), [pipeline-reliability](versions/0.2.0/skills/pipeline-reliability/SKILL.md), [release-check](versions/0.2.0/skills/release-check/SKILL.md) |
| debugging | [concurrency-debug](versions/0.2.0/skills/concurrency-debug/SKILL.md), [dependency-repair](versions/0.2.0/skills/dependency-repair/SKILL.md), [repro-first](versions/0.2.0/skills/repro-first/SKILL.md) |
| defensive-security | [dependency-risk-review](versions/0.2.0/skills/dependency-risk-review/SKILL.md), [incident-readiness](versions/0.2.0/skills/incident-readiness/SKILL.md), [malware-analysis-hygiene](versions/0.2.0/skills/malware-analysis-hygiene/SKILL.md), [secure-review](versions/0.2.0/skills/secure-review/SKILL.md) |
| documentation | [decision-record](versions/0.2.0/skills/decision-record/SKILL.md), [engineering-report](versions/0.2.0/skills/engineering-report/SKILL.md), [repository-onboarding](versions/0.2.0/skills/repository-onboarding/SKILL.md), [technical-docs](versions/0.2.0/skills/technical-docs/SKILL.md) |
| frontend | [design-system-review](versions/0.2.0/skills/design-system-review/SKILL.md), [form-resilience](versions/0.2.0/skills/form-resilience/SKILL.md), [frontend-build](versions/0.2.0/skills/frontend-build/SKILL.md), [frontend-motion](versions/0.2.0/skills/frontend-motion/SKILL.md), [state-boundaries](versions/0.2.0/skills/state-boundaries/SKILL.md) |
| integrations | [api-provider-adapter](versions/0.2.0/skills/api-provider-adapter/SKILL.md), [whatsapp-agent-integration](versions/0.2.0/skills/whatsapp-agent-integration/SKILL.md) |
| mobile | [mobile-app](versions/0.2.0/skills/mobile-app/SKILL.md), [mobile-offline-sync](versions/0.2.0/skills/mobile-offline-sync/SKILL.md) |
| quality | [accessibility-audit](versions/0.2.0/skills/accessibility-audit/SKILL.md), [completion-evidence](versions/0.2.0/skills/completion-evidence/SKILL.md), [performance-budget](versions/0.2.0/skills/performance-budget/SKILL.md), [privacy-data-minimization](versions/0.2.0/skills/privacy-data-minimization/SKILL.md), [structured-data-report](versions/0.2.0/skills/structured-data-report/SKILL.md) |
| testing | [contract-fixtures](versions/0.2.0/skills/contract-fixtures/SKILL.md), [regression-testing](versions/0.2.0/skills/regression-testing/SKILL.md), [release-qa](versions/0.2.0/skills/release-qa/SKILL.md), [tdd-public-seams](versions/0.2.0/skills/tdd-public-seams/SKILL.md), [test-flake-triage](versions/0.2.0/skills/test-flake-triage/SKILL.md) |

## Source review and quality gates

The [candidate source index](catalog/sources.json) retains high-star repositories and license notes as reference only. Star counts are approximate historical snapshots, not quality rankings. Specific reviewed adaptations of Matt Pocock's domain modeling and TDD workflows and Jesse Vincent's verification workflow include exact source blob IDs in the [registry](versions/0.2.0/registry.json), original MIT notices in [notices](notices/), and per-skill attribution. No source code/scripts or dependent files were imported. Other candidates remain unreviewed and inactive.

For a new version, document provenance and individual licenses, inspect the proposed skill and any dependencies for unsafe actions or secret access, require explicit boundaries and a concrete workflow, add metadata and tests, regenerate only that new version's index/shards/pins, then test. Do not rewrite released versioned skills. Original project licensing remains unselected; public source visibility is not itself an open-source license, and third-party MIT notices apply only to the attributed adaptations.

Agent Skills format references: [specification](https://agentskills.io/specification), [Codex skill workflow](https://developers.openai.com/blog/eval-skills), [Claude Code skills](https://code.claude.com/docs/en/skills). Direct skill-host activation still requires real agent evaluation; local routing, integrity, installation and migration tests are not equivalent to automated agent behavior evaluations.

## Context budget

The deterministic route proxy compares raw UTF-8 bytes for index + selected shard + selected Markdown against all active bodies. It estimates context footprint, not tokenizer output, cost, or quality. See [measured routing proxy](docs/context-proxy.md).
