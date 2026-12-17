# CLAUDE.md — FlyGACA/scout

FlyGACA's Claude Code setup (advisor, `repo-scout` agent, ads guard hook, installer), the ads playbook with its copy checker, and the FlyGACA content gate for Markdown, which Qoder also runs. See `README.md`, `PLAN.md`, `ads/PLAYBOOK.md` and, for the content policies, `AGENTS.md` and `.qoder/rules/`.

The shared agent rules in `AGENTS.md` are imported here, so Claude Code loads them with this file:

@AGENTS.md

## Commands

| Task | Command |
| --- | --- |
| Local checks and the test workflow | `npm run check` (installer up to date, copy checker, content gate, tests) |
| Regenerate the installer and the site | `npm run build` (after editing `claude-code/agents/`, `claude-code/hooks/`, `claude-code/install.template.sh`, the data files the dashboard reads, `PLAN.md` or `tools/site/`) |
| Check ad copy | `node tools/ad-copy-lint.mjs [file]` |
| Check Markdown content | `node scripts/gate.mjs` (`--strict` also fails on warnings; `--only links --external` fetches external links) |
| Count the tests | `npm test` (the `tests` summary line) |
| Extend the Qoder scheduled tasks | `node scripts/regenerate-scheduled-tasks.mjs` |

No dependencies. Node 20 or later, POSIX `sh`, `python3`.

## Rules

- **Generated file:** never edit `claude-code/install.sh` by hand. `npm run check` fails when it is stale.
- **`site/` is generated** by `tools/build-site.mjs` and never hand-edited; change `tools/site/` (stylesheet, script) or the generator, then `npm run build`. Only `site/ufuq/` is copied by hand from FlyGACA/UFUQ (see its `SOURCE.txt`; never edited here). The Cloudflare Worker `scout` serves `site/` (`wrangler.jsonc`); its build runs `npm run build`, so the build must need no dependency and no network, and must not fail on checker findings. Never copy `ads/approved-facts.json` values or the ad copy files into `site/`. Who may open it: `docs/ACCESS.md`.
- **The hook is POSIX `sh`** and has to run on macOS and Linux (`dash`). Keep it dependency-free.
  - Add a test in `test/ads-guard.test.mjs` for every new decision rule.
  - A change that loosens a deny or an ask needs the owner's approval.
- **`ads/approved-facts.json` is the owner's.** Never add prices, offers or domains to it without the owner confirming them in the conversation.
- **`ads/platform-limits.json`:**
  - Set `verified: true` only with a `source` URL to the platform's own docs.
  - Mark third-party claims as such everywhere.
- **Ad copy:**
  - No claim of GACA affiliation, approval or official status.
  - No unconfirmed prices.
  - Arabic and English together.
  - Every copy file passes the checker before review.
- **Content policies:** before editing Markdown, read `AGENTS.md` (the shared baseline) and the matching `.qoder/rules/*.mdc` file; where they conflict, the more specific `.qoder/rules` file wins. `scripts/gate.config.json` decides which checks the gate runs and with what limits.
  - Never edit `scripts/gate.mjs` or `test/gate.test.mjs` to make a finding disappear. Fix the content, or leave the finding for the owner.
  - Never invent a GACAR citation, part number or `source-verified` date.
- **Qoder scheduled tasks** (`.qoder/scheduled_tasks.json`, prompts in `.qoder/prompts/`) stop at `expiresAt`. Extending them is `node scripts/regenerate-scheduled-tasks.mjs`; the separate, non-expiring weekly external-link check is in `.github/workflows/qoder-gate.yml`.
- **Branches and publishing:** work on a new branch per task and open draft PRs. Never merge to `main`. Never connect, publish or change a live ad account, and never deploy, without the owner's explicit approval.
- **Other repositories:** do not modify them (FlyGACA, Captain-Adel, Office, …) without the owner's permission. The UTM-capture work in PLAN.md phase 1 is separate PRs there.
- **Secrets:** never commit them. Ad-platform credentials belong in the connectors, not in this repo.

## Git & GitHub workflow (all Wakers and agents)

Enforced by branch protection on main; a brief never overrides these rules.

1. **Branching:** never commit/push to `main`, never force-push. Every task: `git fetch origin` then branch from `origin/main` (not a local branch). Name: `<type>/<topic>-<YYYYMMDD>`, type in `fix|feat|docs|ci|eval|chore`. One task = one branch = one PR. Use `git worktree`; remove worktree and local branch after the PR is opened.

2. **Pull requests:** always Draft; only Adel marks ready and merges; agents never merge/approve/dismiss. Title `"<type>: <what changed>"`. Body sections in order: **What changed**; **Verified** (exact commands + results, no unverified claims); **Not verified / residual risk**; **Reviewer requested** (مدقق الأنظمة for any GACAR/SANS/AIP/regulatory wording, مختبر الجودة for UI/flow). Keep PRs small; split unrelated changes.

3. **Gates before PR:** `npm install` and `npm run check` (install/site build checks, ad-copy lint, repository gate and unit tests). *(Script names reflect this repo's `package.json`.)*

4. **Red lines:** no secrets/tokens/keys anywhere (code, briefs, PR text, logs, memory, knowledge); never add repo secrets — report missing and stop. No production changes (deploys, Vercel/Cloudflare/HF settings, DNS, billing); if a fix is config-only, write exact steps and stop. No external communication from a repo task. Regulatory text: no new numbers without a cited GACAR/AIP source; uncertain items marked «يحتاج تحقق» and routed to مدقق الأنظمة.

5. **Ownership:** one primary writer per repo — **مهندس البرمجيات (Software Engineer)** writes the code; **مهندس العمليات (Operations Engineer)** owns `.github/`, infrastructure and deploy configuration; **مطوّر الواجهات (Frontend Developer)** owns the UI layer of the flygaca websites; **دعم شرّفونا (Sharrafona support)** delivers drafts only, in the Sharrafona repository, and does not write to other repositories. Writers/advisors/analysts deliver drafts under `docs/audits/` or `docs/drafts/` on their own branch and do not edit `src/`, `evals/` or `landing/` unless a brief explicitly assigns the file set. Reviewers comment on PRs, never push to the author's branch. Scheduled automations are report-only: no branches, commits or PRs.

6. **Reporting:** only verified facts with command, commit SHA and PR URL. If a finding contradicts an earlier report (e.g. already fixed on main), say so and name the commit. Max 3–5 agent sessions per repo at once; if the daemon/runner is saturated, wait, don't loop.
