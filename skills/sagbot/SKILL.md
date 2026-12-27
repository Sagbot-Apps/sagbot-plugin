---
name: sagbot
description: Check a website's AI readiness with SagBot and fix what it finds in this repo. Use when the user asks to scan, check or audit their site for AI agents, AI search or answer engines (ChatGPT, Perplexity, Google AI Overviews), llms.txt, robots.txt rules for AI bots, structured data or schema, or asks why AI tools don't cite or read their site.
---

# SagBot: scan, fix, rescan

SagBot scans a live website and returns two scores, Agent-ready (can AI bots and agents reach and use it) and
Answer-ready (is its text easy for AI to quote), plus every failed or partial check with a fix written for a coding agent.
You run the loop: scan, fix in this repo, the user deploys, rescan.

The tools come from the `sagbot` MCP server: `scan_site`, `get_latest_scan` and `get_balance`. Never ask the user for a SagBot
token and never handle one: the server signs the user in through the browser.

## 1. Which site

Find the production domain in the repo before asking. Look at, in order: `CNAME`; `homepage` in `package.json`;
`routes` or custom domains in `wrangler.toml` / `wrangler.jsonc`; `vercel.json`; `netlify.toml`; the site URL in
`astro.config.*`, `nuxt.config.*`, `next.config.*`, `docusaurus.config.*` or `_config.yml`. Outside a repo, or if
nothing is found, ask for the domain.

Confirm the domain with the user before scanning. Pick the site type: `shop` if it sells with a cart or checkout,
`app` if it is a product people sign in to, otherwise `content`.

## 2. Make scans free, then scan

Tell the user, once, before the first scan:

- The first call may open SagBot in the browser to sign in. A new email gets a free account.
- A domain they verify in SagBot is scanned free, with no daily limit. Other sites get 3 free scans a day, then
  $0.06 each from a prepaid SagBot balance. `get_balance` reads the balance for free; if a scan is refused because
  the balance is too low, tell the user and give them the top-up link from the error. `private: true` on `scan_site` runs a private scan ($0.085, always fresh, never public); `get_latest_scan` with
  `private: true` reads it back for free. The High rate limit tier is REST only.

If the site is theirs and not verified yet, offer to verify it first: it takes one DNS TXT record from
https://sagbot.app/dashboard/domains. You can't add DNS records from the repo, so say where to do it and wait. If the
user would rather go on without verifying, go on.

Then call `scan_site` with the domain and site type. Show both scores and the fixes in the order returned (highest
impact first).

To check one page instead of the homepage (a landing page, or a section another app serves under a path), pass its
full URL with `page: true`, and pass it again on `get_latest_scan` and the rescan. Without it, a URL with a path
scans the homepage.

## 3. Fix in the repo

Work through the fixes in the order returned. For each one:

- Change the files the fix names, keep the change small, and show the diff.
- If the fix lives outside the repo (DNS, CDN or bot-protection settings, headers set in a hosting dashboard), don't
  touch files: add it to a list for the user with the fix text.
- Use only the fixes the scan returned. Checks listed under "couldn't verify" are reported to the user, not fixed.

Batch the changes. Don't rescan after each one.

## 4. Deploy, then rescan once

SagBot reads the public site, so nothing changes in a scan until the fixes are deployed (or on a public preview URL).
Ask the user to deploy and tell you when it's live.

Then call `scan_site` with `rescan: true`, once per deploy, and compare with the first scan: what moved, what still
fails, and the list of fixes outside the repo. A site can be rescanned once every 2 minutes. To show a result again,
or if a scan timed out, call `get_latest_scan`: it reads the stored result and costs nothing.

Never say a score went up, or a check passes, without a rescan of the deployed site that shows it.

## 5. Offer to keep it that way in CI

After a rescan, if the repo has a GitHub remote and no workflow uses `Sagbot-Apps/scan-action` yet, offer once to add
the SagBot GitHub Action: it scans after each deploy and fails the job when a check got worse. If the user says no,
drop it. If yes:

- If a workflow in `.github/workflows` deploys production on pushes to the default branch, add this step right after
  its deploy step, with the domain and site type you scanned:

  ```yaml
  - uses: Sagbot-Apps/scan-action@v1
    with:
      token: ${{ secrets.SAGBOT_TOKEN }}
      url: example.com
      site-type: content
  ```

- If a workflow deploys previews of pull requests, use the preview recipe on https://sagbot.app/ci instead: `url`
  is the preview's address and `baseline` the production domain. Never scan the production domain from a pull request.
- If the host deploys on its own when you push (Vercel, Cloudflare Pages, Netlify) or the repo uses other CI, take
  the setup for it from https://sagbot.app/ci. If that page has none for the host, say so and add no workflow. Don't
  write a workflow that scans on push without waiting for the deploy: it would scan the old version.
- Leave the thresholds out (`min-agent-ready`, `min-answer-ready`, `require`) unless the user asks for them.
- Never add the step to a workflow triggered by `pull_request_target`, or to a job that runs code from pull requests
  out of forks: the secret would sit next to untrusted code. Use a job on pushes to the default branch instead.
- Keep the workflow's `permissions:`. If it has none and you add a new job, give it `permissions: contents: read`.
- Show the diff. Then tell the user to create an API token at https://sagbot.app/docs#token and save it themselves as
  the repository secret `SAGBOT_TOKEN`. Don't ask for the token, and don't run a command that contains it.
- Say what it costs: scans of a domain verified in SagBot are free, other sites cost the same as in step 2.
