# SagBot plugin

Check your website's AI readiness from your coding agent and fix what it finds in your repo. [SagBot](https://sagbot.app)
scans the live site for AI agents and answer engines (robots.txt rules for AI bots, llms.txt, structured data, how
citable your pages are) and returns a fix for every failed check. Your agent applies the fixes, you deploy, and it
rescans to show what changed.

The plugin adds one skill, `sagbot` (scan, fix, rescan), and the SagBot MCP server, `https://mcp.sagbot.app/mcp`.
There is no token to set up: the first scan opens SagBot in your browser, you sign in and press Allow.

## Install

| Agent | Install | Tested |
|---|---|---|
| Claude Code | `/plugin marketplace add Sagbot-Apps/sagbot-plugin`, then `/plugin install sagbot@sagbot` | yes (2026-11-26) |
| OpenAI Codex | `codex plugin marketplace add Sagbot-Apps/sagbot-plugin`, then `codex plugin add sagbot@sagbot` | not tested yet |
| GitHub Copilot / VS Code | `copilot plugin install Sagbot-Apps/sagbot-plugin`, or in VS Code: Chat: Install Plugin from Source | not tested yet |
| Cursor | Cursor Marketplace (pending review) | not tested yet |
| Gemini CLI | `gemini extensions install https://github.com/Sagbot-Apps/sagbot-plugin` | not tested yet |
| Devin | `devin plugins install Sagbot-Apps/sagbot-plugin` | not tested yet |
| Google Antigravity | `agy plugin install https://github.com/Sagbot-Apps/sagbot-plugin` | not tested yet |
| Kimi Code | `/plugins install https://github.com/Sagbot-Apps/sagbot-plugin` | not tested yet |

If you added a `sagbot` MCP server by hand before (from [sagbot.app/mcp](https://sagbot.app/mcp)), you can remove it,
for example `claude mcp remove sagbot`: the plugin brings its own, and two copies of the same tools only add noise.

## Use

Ask your agent something like "check my site with SagBot and fix what you can". It finds your domain in the repo
(or asks), confirms it with you, scans, and works through the fixes in order of impact. Fixes that live outside the
repo, such as DNS or CDN settings, come back as a list for you. After you deploy, it rescans once and shows what moved.

After that rescan it offers, once, to add the [SagBot GitHub Action](https://sagbot.app/ci) to your workflow, so a deploy
that makes a check worse fails the job. You create the API token for it and save it as a repository secret yourself; the
agent never sees it.

On the first scan your agent opens SagBot in the browser. Sign in with your email, Google or GitHub (a new email gets
a free account) and press Allow. You can revoke the connection any time in
[Account → Credentials](https://sagbot.app/account/credentials).

## Cost

A domain you verify in SagBot (one DNS TXT record, at [My domains](https://sagbot.app/dashboard/domains)) is scanned
free with no daily limit. Other sites get 3 free scans a day, then $0.06 each from a prepaid SagBot balance. Reading a
stored result again is free. `private: true` on `scan_site` runs a private scan ($0.085, always fresh, seen only by your account and SagBot admins); `get_latest_scan` with `private: true` reads it back for free. The High rate limit tier is REST only.

## What is sent to SagBot

The domain you ask to scan and your SagBot account. SagBot fetches the public site the way a crawler does. Scan
results of public URLs are public on sagbot.app, like any SagBot scan; a verified owner can hide them.

[Privacy policy](https://sagbot.app/privacy) · [Terms](https://sagbot.app/terms) · Contact: bot@sagbot.app

## License

MIT
