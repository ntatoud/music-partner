<img src="assets/icon.svg" width="64" height="64" alt="">

# music-partner

A web app to learn and practise music, guitar first. So far it has one page, which names the note you play and measures the delay.

## Start

Install [Vite+](https://viteplus.dev/guide/), then:

```sh
vp install
vp dev
```

The microphone page works as is. Sign-in needs a `.env` file; without the Google values it stays off:

```sh
BETTER_AUTH_SECRET=   # openssl rand -base64 32
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=     # https://console.cloud.google.com/apis/credentials
GOOGLE_CLIENT_SECRET=
```

- [AGENTS.md](AGENTS.md): the rules, for humans and agents alike
- [docs/adr](docs/adr): the decisions and their reasons
