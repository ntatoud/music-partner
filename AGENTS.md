# music-partner

A web app to learn and practise music, guitar first. It shows what to play, listens through the microphone, and says whether the note or chord was right. It must work on an iPhone, a Samsung tablet and a MacBook.

The stack and the reasons for it are in `docs/adr/`.

This file is for every agent and every human. `CLAUDE.md` only imports it, and `.claude/skills` links to `.agents/skills`: write rules here, never in a file one tool alone reads.

## Commands

Every tool runs through the `vp` CLI (Vite+), the package manager included.

| Command | Does |
| --- | --- |
| `vp install` | Installs dependencies and the git hooks. Run it after a pull. |
| `vp check <paths>` | Format, lint and types |
| `vp run fix` | Fixes format and lint |
| `vp test <files>` | Tests |
| `vp run ready` | Build, check and unit tests. Run it before every push. |
| `vp run e2e --project=chromium` | Browser tests, with a guitar recording as the microphone. CI also runs `webkit`. |
| `vp dev` | The app on `http://localhost:3000` |
| `vp add <package>` | Adds a dependency |

Import `defineConfig` from `vite-plus` and test helpers from `vite-plus/test`.

## Layers

| Folder | Holds | May import |
| --- | --- | --- |
| `src/music` | The song model: notes, chords, rests, durations. Pure TS. | nothing of the app |
| `src/audio` | Microphone, detection, metronome, sound. Pure TS. | `music` |
| `src/components/ui` | shadcn components, with nothing musical in them | nothing of the app |
| `src/modules/<module>` | The React components of one part of the app, such as `tuner` | `music`, `audio`, `components/ui` |
| `src/server` | Database, auth, server functions | `music` |
| `src/routes` | TanStack Start routes, kept thin | all of them |

`oxlint.config.ts` enforces this table: change both together. `music` and `audio` import no framework, so they outlive the choice of one. Import app code through `#/`, never a relative path.

## Rules that code will not tell you

- **Audio stays on the device.** Never send or store a recording on the server.
- **Free hosting is a constraint.** The Cloudflare free plan gives 10 ms of CPU per request: no heavy work on the server, and no password hashing.
- **You cannot hear.** Prove an audio change with a test against a recording and its expected notes, never with "it sounds right". A synthetic tone alone is not proof.
- **The microphone does not tell the string.** The same note exists at several places on the neck: say "right note", never "right position".
- **The audio thread must not wait.** Its code lives in `src/audio/realtime`: no allocation, I/O or lock there once it runs. That is why it alone may use `let`; everywhere else, lint asks for `const` and pure functions. Do not move code there to escape the rule, nor hide a `let` in a mutable object.
- **This repo is public.** No secret, no copyrighted score, tab or recording, and nothing private in an issue or a PR.

- **The database schema is SQL.** Add a numbered file to `db/migrations`, never edit one already merged, and add the columns you read to `src/server/database.ts`. Void applies them on `vp dev` and on deploy.
- **Components run on UI SDK, not Radix.** Use the `ui-sdk` skill before you add or change one. `vp install` links it from the package, so it matches the installed version. In modules, use `src/components/ui` rather than `@ui-sdk/react`. Where the skill disagrees with this file or `test-first`, they win.
- **Each server setting goes in `env.ts`.** Local values go in `.env`. Void refuses any other `.env.*` file.

## Working together

- One task, one branch, one worktree, one small PR. Never push to `main`.
- Before you start, check the open PRs for one that touches the same files.
- Commits and PR titles follow Conventional Commits: `feat(audio): detect a held note`.
- A behaviour change needs proof: see `.agents/skills/test-first/SKILL.md`.
- Specs and tickets are GitHub issues: see `docs/agents/issue-tracker.md`.
- When a skill calls `tdd`, use `test-first`. When it calls `code-review` and your tool has none, review the diff against `main` yourself.
- Say what you did not verify. An iPhone or a tablet you did not test on is not tested.
- Ask a human before you add a dependency, change a decision in `docs/adr/`, deploy, or loosen a check (a lint rule, a type flag, a skipped test).
- A change to a file listed in `.github/CODEOWNERS` needs the approval of the other human. Give it its own PR when it can stand alone. Never approve a PR, merge with `--admin` or edit the branch protection to get past it.
- A suppression names its rule and its reason: `// oxlint-disable-next-line <rule> -- <reason>`. Fix the finding first.

## Keeping this file useful

Every agent reads this on every task. Add a line only when an agent would get it wrong from the code alone. Leave out lists of files, components or features. Rewrite a rule in place instead of adding a second one.
