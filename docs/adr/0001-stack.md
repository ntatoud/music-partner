# 1. Stack

Status: accepted, 2026-12-21

## Context

Several people and their agents build the app. Each user finds their songs on a phone, a tablet and a laptop. Hosting must be free.

## Decision

| Need      | Choice                                         |
| --------- | ---------------------------------------------- |
| Toolchain | Vite+                                          |
| App       | TanStack Start, React, TypeScript              |
| Hosting   | Cloudflare Workers free plan, deployed by Void |
| Database  | D1, queried with Kysely                        |
| Accounts  | Better Auth, with Google sign-in               |
| Sound     | Web Audio and AudioWorklet                     |

Rust compiled to WebAssembly may replace the TypeScript detection, only if measurements call for it.

## Rejected

- **Start UI**: not wanted by the project owner.
- **Native, or Flutter with Rust**: lower audio latency, but stores, Xcode, and a server for accounts all the same.
- **Drizzle and Void's own auth**: Kysely is preferred, and Void's managed auth does not support TanStack Start.
- **Passwords**: hashing them safely does not fit in 10 ms of CPU.

## Consequences

- Migrations are written in SQL, as Void generates them only from a Drizzle schema.
- Void is young: pin its version, and keep `src/music` and `src/audio` free of it.
- Void's preview deployments cover static sites only. An app with a server needs a separate test environment.
- Browser audio latency is unproven on the target devices. Measure it before building on it.
