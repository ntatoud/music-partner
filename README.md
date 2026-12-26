<img src="public/icon.svg" width="64" height="64" alt="">

# music-partner

A web app to learn and practise music, guitar first. So far it is an interface prototype with two example songs, and a microphone page that names the note you play and measures the delay.

## Start

Install [Vite+](https://viteplus.dev/guide/), then:

```sh
cp env.example .env
vp install
vp dev
```

The microphone page works as is. Sign-in stays off until you fill in the Google values in `.env`. The file is not called `.env.example` because Void refuses that name.

- [AGENTS.md](AGENTS.md): the rules, for humans and agents alike
- [docs/adr](docs/adr): the decisions and their reasons

See [Production on Cloudflare](docs/deployment.md) for deployment and recovery.

## Before committing

Install [Gitleaks](https://github.com/gitleaks/gitleaks#installing) on your PATH (`brew install gitleaks` on macOS). The pre-commit hook installed by `vp install` runs `vp staged`, then scans staged changes for secrets. It blocks the commit if Gitleaks is missing or finds a secret.
