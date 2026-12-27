# Buddy Skill

One small router file; on-demand verified upstream Agent Skills stay in this GitHub repository.

**V0.3.0 external collection:** 12 reviewed original upstream skill bodies from seven source repositories, six categories. 834 additional SKILL.md source paths across eight pinned repositories are discovery/reference only, not imported, enabled, or tested. V0.1 and V0.2 (51 legacy workflows in V0.2) are preserved in their archived version paths; the V0.3 default selects only upstream originals.

The Buddy-prefixed aliases are routing metadata. Every included SKILL.md retains its exact original name, wording, author attribution and source blob; Buddy Skill is not the upstream author or an endorsed partner. Original source and license bytes are preserved. No third-party helper scripts are installed or executed.

## Install one router without cloning

Run in a trusted project with Node.js 20+ and network access. This POSIX command downloads one Markdown file from the Buddy Skill repository, checks its expected SHA-256, refuses conflicting paths and does not execute downloaded text.

```sh
node -e 'const f=require("fs"),p=require("path"),c=require("crypto"); (async()=>{const dst=p.resolve(process.argv[1]),parts=dst.slice(p.parse(dst).root.length).split(p.sep);let cur=p.parse(dst).root; for(const part of parts){cur=p.join(cur,part);try{if(f.lstatSync(cur).isSymbolicLink())throw Error("Symlink refused");}catch(e){if(e.code==="ENOENT")break;throw e;}}const r=await fetch("https://raw.githubusercontent.com/Sumit-tech01/buddy-skill/main/router/SKILL.md",{redirect:"error"});if(!r.ok)throw Error("Download failed "+r.status);const b=Buffer.from(await r.arrayBuffer());if(c.createHash("sha256").update(b).digest("hex")!=="5b018bf2e49e6e79ea1a98939c7c285326be39e348ab01f71b94706dd79d6f8e")throw Error("Digest mismatch");f.mkdirSync(p.dirname(dst),{recursive:true});f.writeFileSync(dst,b,{flag:"wx"});console.log("Installed one router: "+dst)})().catch(e=>{console.error(e.message);process.exitCode=1})' .agents/skills/buddy-skill/SKILL.md
```

For Claude Code change the final path to `.claude/skills/buddy-skill/SKILL.md`. For Codex the documented project path is `.agents/skills/buddy-skill/SKILL.md`. An existing file is never overwritten by this command. Do not delete local edits; use the explicit migration CLI below. Linux/Node installation is tested; macOS Intel/Windows and live host agent behavior are not tested.

## Route and use

- Ask **Use Buddy Skill buddy-anthropics-frontend-design** for an exact skill or **Use Buddy Skill frontend** for a category.
- Where a host supports invocation, `/buddy-skill frontend` may work; it is not a universal slash alias.
- Named selection reads only index, one category shard, and one exact Markdown. The router verifies SHA-256 before reading; the local CLI also verifies original Git blob SHA.
- Automatic matching and category packs exclude explicit-only skills: select those by full alias. Source limitations are in the verified registry/shard. No remote link or embedded command automatically runs, and the source does not authorize edits, API calls, publication, credentials, installation or spending.
- If hashing/network access or a prerequisite is unavailable, report that limit. The optional Cloudflare feedback reference was excluded; the web performance audit uses existing authorized browser tools. No new external tool setup is implied.

## Active external originals

| Buddy routing alias | Category | Original source | License | Invocation |
|---|---|---|---|---|
| [buddy-anthropics-brand-guidelines](versions/0.3.0/skills/buddy-anthropics-brand-guidelines/SKILL.md) | frontend | [anthropics/skills](https://github.com/anthropics/skills/blob/719bc4d770751e89b8937629f83a2f87bcdef070/skills/brand-guidelines/SKILL.md) | Apache-2.0 | explicit |
| [buddy-anthropics-frontend-design](versions/0.3.0/skills/buddy-anthropics-frontend-design/SKILL.md) | frontend | [anthropics/skills](https://github.com/anthropics/skills/blob/719bc4d770751e89b8937629f83a2f87bcdef070/skills/frontend-design/SKILL.md) | Apache-2.0 | auto |
| [buddy-cloudflare-web-perf](versions/0.3.0/skills/buddy-cloudflare-web-perf/SKILL.md) | quality | [cloudflare/skills](https://github.com/cloudflare/skills/blob/632f781b4a1f889050af7dbf70e83375135ba1ad/skills/web-perf/SKILL.md) | Apache-2.0 | auto |
| [buddy-github-add-educational-comments](versions/0.3.0/skills/buddy-github-add-educational-comments/SKILL.md) | documentation | [github/awesome-copilot](https://github.com/github/awesome-copilot/blob/72b50b3a8e3730d0d4f715cb8202740894414f74/skills/add-educational-comments/SKILL.md) | MIT | explicit |
| [buddy-github-api-breaking-change-detector](versions/0.3.0/skills/buddy-github-api-breaking-change-detector/SKILL.md) | backend | [github/awesome-copilot](https://github.com/github/awesome-copilot/blob/72b50b3a8e3730d0d4f715cb8202740894414f74/skills/api-breaking-change-detector/SKILL.md) | MIT | auto |
| [buddy-github-architecture-blueprint-generator](versions/0.3.0/skills/buddy-github-architecture-blueprint-generator/SKILL.md) | architecture | [github/awesome-copilot](https://github.com/github/awesome-copilot/blob/72b50b3a8e3730d0d4f715cb8202740894414f74/skills/architecture-blueprint-generator/SKILL.md) | MIT | auto |
| [buddy-google-labs-code-enhance-prompt](versions/0.3.0/skills/buddy-google-labs-code-enhance-prompt/SKILL.md) | frontend | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills/blob/5f0a59a4b58fd4e1eac60b95447bfb8005412902/plugins/stitch-utilities/skills/enhance-prompt/SKILL.md) | Apache-2.0 | auto |
| [buddy-mattpocock-grilling](versions/0.3.0/skills/buddy-mattpocock-grilling/SKILL.md) | architecture | [mattpocock/skills](https://github.com/mattpocock/skills/blob/c00d7366b32ef2322bdf338c32962d7599c189d9/skills/productivity/grilling/SKILL.md) | MIT | explicit |
| [buddy-mattpocock-handoff](versions/0.3.0/skills/buddy-mattpocock-handoff/SKILL.md) | documentation | [mattpocock/skills](https://github.com/mattpocock/skills/blob/c00d7366b32ef2322bdf338c32962d7599c189d9/skills/productivity/handoff/SKILL.md) | MIT | explicit |
| [buddy-microsoft-github-issue-creator](versions/0.3.0/skills/buddy-microsoft-github-issue-creator/SKILL.md) | documentation | [microsoft/skills](https://github.com/microsoft/skills/blob/a50fc3f32c922763fef923d8ce4623fd5badbf73/.github/skills/github-issue-creator/SKILL.md) | MIT | auto |
| [buddy-obra-receiving-code-review](versions/0.3.0/skills/buddy-obra-receiving-code-review/SKILL.md) | quality | [obra/superpowers](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/receiving-code-review/SKILL.md) | MIT | auto |
| [buddy-obra-verification-before-completion](versions/0.3.0/skills/buddy-obra-verification-before-completion/SKILL.md) | testing | [obra/superpowers](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/verification-before-completion/SKILL.md) | MIT | auto |

Each file is byte-identical to the pinned original (verified Git blob SHA). See [registry](versions/0.3.0/registry.json) for source commit, file and license blob SHA, author, limitations and full source URL; [license notices](versions/0.3.0/notices/) contain exact upstream license text. Anthropic's repository-wide third-party notices are retained. Individual source licenses apply to their identified files; project-wide licensing for Buddy's own router and tooling is not yet selected.

## Discovery inventory — NOT active skills

| Source | SKILL.md paths | Imported | Reference only |
|---|---:|---:|---:|
| [anthropics/skills](https://github.com/anthropics/skills/tree/719bc4d770751e89b8937629f83a2f87bcdef070) | 20 | 2 | 18 |
| [cloudflare/skills](https://github.com/cloudflare/skills/tree/632f781b4a1f889050af7dbf70e83375135ba1ad) | 25 | 1 | 24 |
| [microsoft/skills](https://github.com/microsoft/skills/tree/a50fc3f32c922763fef923d8ce4623fd5badbf73) | 216 | 1 | 215 |
| [mattpocock/skills](https://github.com/mattpocock/skills/tree/c00d7366b32ef2322bdf338c32962d7599c189d9) | 39 | 2 | 37 |
| [obra/superpowers](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195) | 15 | 2 | 13 |
| [github/awesome-copilot](https://github.com/github/awesome-copilot/tree/72b50b3a8e3730d0d4f715cb8202740894414f74) | 506 | 3 | 503 |
| [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills/tree/5f0a59a4b58fd4e1eac60b95447bfb8005412902) | 16 | 1 | 15 |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97) | 9 | 0 | 9 |

See the [complete pinned discovery inventory](versions/0.3.0/sources.json). Vercel's pinned tree does not contain a complete license notice; its skills are reference only until redistribution terms and dependencies can be verified. This is not a claim of exhaustive GitHub coverage. Additional public discovery leads, not yet audited: [AWS Agent Toolkit](https://github.com/aws/agent-toolkit-for-aws), [AWS samples](https://github.com/aws-samples/sample-agent-skills-for-builders), [Google Skills](https://github.com/google/skills), [Gemini Skills](https://github.com/google-gemini/gemini-skills), [Expo](https://github.com/expo/skills), [OpenAI Plugins](https://github.com/openai/plugins). The earlier [candidate repo overview](catalog/sources.json) is still retained.

## Optional maintainer CLI

Regular agents do not need a local clone. The source maintainer can use:

```sh
git clone https://github.com/Sumit-tech01/buddy-skill.git
cd buddy-skill
node bin/buddy-skill.js list --category frontend
node bin/buddy-skill.js discover --source vercel --name react
node bin/buddy-skill.js show buddy-anthropics-frontend-design
node bin/buddy-skill.js resolve --name buddy-cloudflare-web-perf
node bin/buddy-skill.js fetch --name buddy-microsoft-github-issue-creator
node bin/buddy-skill.js install --agent codex --project /absolute/project --dry-run
node bin/buddy-skill.js install --agent codex --project /absolute/project
node bin/buddy-skill.js update --agent codex --project /absolute/project
node bin/buddy-skill.js rollback --agent codex --project /absolute/project
npm run validate
npm test
```

Other destinations: `--agent claude` or explicit `--target /absolute/path/buddy-skill/SKILL.md`. Update supports unchanged V0.1/V0.2 router files to V0.3; rollback from V0.3 returns an exact V0.2 router. Unknown or edited files and symlinks are refused. Only one router file survives install, update or rollback, with no persistent cache. Operate in a trusted project (not protection against an adversarial concurrent filesystem writer).

`discover` searches inactive metadata by source and/or file name; it does not download/activate any candidate. `resolve` prints verified selection metadata; `show` and `fetch` print data and never evaluate it. `fetch --category` reads only auto-invocable members of the chosen category. No paid API, package publication, bulk clone by the router, external code execution, or cross-agent quality claim.

## Versions and contribution workflow

- [V0.3 index](versions/0.3.0/index.json) is pinned in the [router](router/SKILL.md); [versions](router/versions.json) anchors exact router bytes. Each shard pins each body. A hash is not a signature or a general trust grant.
- [V0.2 registry](versions/0.2.0/registry.json), [V0.2 router](router/versions/0.2.0/SKILL.md), [V0.1 catalog](catalog.json), [V0.1 router](router/versions/0.1.0/SKILL.md). Legacy contents unchanged, and V0.2 context proxy [measurement](docs/context-proxy.md) remains historical, not a V0.3 model-token result.
- Future import: inspect exact upstream license and notices, source bytes, dependencies and permission boundaries; copy unchanged bytes only when allowed; record author/repo/commit/path/blob, limitations and invocation; reject or index uncertain items; test integrity and update only a new version. Do not execute third-party scripts or invent replacement skill content.
- Agent Skills references: [specification](https://agentskills.io/specification), [Codex skill workflow](https://developers.openai.com/blog/eval-skills), [Claude Code skills](https://code.claude.com/docs/en/skills).
