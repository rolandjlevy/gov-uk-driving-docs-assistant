# To do

Last updated: 2026-12-29.

## 1. Spending limit
- [ ] In the Claude Console, open [Spend limits](https://platform.claude.com/spending/spend-limits) and set a monthly limit for the organisation.
- [ ] Confirm `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set in Vercel.

### Optional: separate workspace and key for the demo
Do this on a computer. Never commit the key or paste it into a chat.

1. On the [Workspaces page](https://platform.claude.com/settings/workspaces), click **Create workspace** (needs an organisation admin). Name it, for example, `driving-demo`.
2. In the workspace panel, open **Spend limits** and set a monthly limit below the organisation limit.
3. On the [API keys page](https://platform.claude.com/settings/keys), pick the new workspace, click **Create key** and copy it.
4. In Vercel, **Settings → Environment Variables**, replace `ANTHROPIC_API_KEY` for **Production**.
5. Redeploy production. The old key stays in use until you do.
6. Ask the live app one question to check it answers.

Keep the current key in your local `.env`, so eval runs don't use the demo's limit. Disable the old key only if nothing else uses it.

## 2. Evals
- [x] Answer keys checked against the live pages (AI check) and evals re-run on 46 questions, 2026-12-28.
- [ ] Hand-check a sample of the answer keys, mainly fees, dates and recently changed rules.

## Known issues
- [ ] The agent sometimes refuses g10 (MOT history) and g41 (no log book) because its answer has no valid citation.
- [ ] "Do I need to tell DVLA when I sell my car?" has sometimes mixed up the log book, no log book and motor trade steps. g41 does not reproduce this, and the fact score does not penalise wrong extra claims.
- [ ] Some answers cite pages that aren't relevant (bereavement, written-off vehicles).
- [ ] "Not covered" replies can quote figures but show no source link.
- [ ] A Vercel preview failed with `GOV_UK_DB_URL is not set`. Check the Neon connection includes Preview, then redeploy.

## Later
- [ ] Write the case study (stage 9) and add the project to the portfolio.
- [ ] Tracing and cost per question (stage 6), and experiments (stage 7).
- [ ] Show when the GOV.UK pages were last fetched, and that only 70 pages are in scope.
- [ ] Add tests for `/api/ask` (rate limits and bad input).
- [ ] Remove the stale `DATABASE_URL` and `EMBEDDING_PROVIDER` comments from `.env.example`.
