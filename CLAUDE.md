```markdown
# claude.md — Basic MVP Bot Backend

This document defines the **minimum viable product (MVP)** for the SECP backend:  
an **Express.js + Slack bot** that integrates with **Slack**, **Jira**, and **GitHub**,  
with **Postgres persistence** and a **rules-based Agent Brain**.  

The goal is to track **status changes, blockers, and PR events** across a project,  
store them in Postgres, and automatically post curated updates into Slack channels.  

---

## Tech Stack
- **Node.js (TypeScript)**
- **Express.js** — web server & webhook handling.
- **Slack Bolt SDK** — Slack events and posting messages.
- **Axios** — Jira REST API calls.
- **Octokit** — GitHub API client.
- **PostgreSQL** — event persistence and project context.
- **pg** (or Prisma) — database client.


---

## Folder Structure
```
repo/
├── src/
│ ├── app.ts # Express app setup
│ ├── slack/ # Slack helper
│ │ └── index.ts # Slack client init
│ ├── integrations/
│ │ ├── jira.ts # Jira webhook handler
│ │ └── github.ts # GitHub webhook handler
│ ├── agent/ # Agent Brain logic
│ │ └── processor.ts # Poll unprocessed events, apply rules
│ ├── db.ts # Postgres connection
│ └── routes.ts # Express routes for webhooks
├── package.json
├── tsconfig.json
└── .env
```

---

## Slack Behavior — MVP
1. Jira Blockers → Post blocker updates to #proj-blockers.
2. Jira Status Changes → Post only meaningful transitions (e.g. "In Progress → Done") to #proj-status.
3. GitHub PRs → Post PR opened/closed/merged events to #proj-prs.
4. Deduplication → Do not repost the same event twice.

---

## Jira Integration (src/integrations/jira.ts)
### Jira Webhook Setup
Webhook setup in Jira should trigger on:
- `issue_updated`
- `issue_transitioned`

### Example Handler
```ts
import { Request, Response } from "express";
import { saveEvent } from "../db";

export async function jiraWebhook(req: Request, res: Response) {
  const { issue, changelog } = req.body;

  if (changelog && changelog.items) {
    const statusChange = changelog.items.find(i => i.field === "status");
    if (statusChange) {
      await saveEvent({
        source: "jira",
        type: "status_changed",
        project: issue.fields.project.key,
        payload: {
          issueKey: issue.key,
          from: statusChange.fromString,
          to: statusChange.toString,
          assignee: issue.fields.assignee?.displayName
        }
      });

      await postToSlack(#proj-eng-status, Jira issue *${issue.key}* changed status: ${statusChange.fromString} → ${statusChange.toString});
    }
  }

  res.status(200).send("ok");
}

```

---

## GitHub Integration (src/integrations/github.ts)
### GitHub Webhook Setup
Configure webhook for events:
- `pull_request.opened`
- `pull_request.closed`
- `pull_request.merged`

### Example Handler
```ts
import { Request, Response } from "express";
import { postToSlack } from "../slack";

export async function githubWebhook(req: Request, res: Response) {
  const event = req.headers["x-github-event"];
  const pr = req.body.pull_request;

  if (event === "pull_request") {
    if (["opened", "closed"].includes(req.body.action)) {
      await saveEvent({
        source: "github",
        type: `pr_${req.body.action}`,
        project: pr.base.repo.name,
        payload: {
          title: pr.title,
          url: pr.html_url,
          user: pr.user.login,
          merged: pr.merged || false
        }
      });
    }
    if (req.body.action === "opened") {
      await postToSlack(`#proj-eng-prs`, `🔹 PR opened: ${pr.title} by ${pr.user.login} (${pr.html_url})`);
    }
    if (req.body.action === "closed") {
      const status = pr.merged ? "merged" : "closed";
      await postToSlack(`#proj-eng-prs`, `✅ PR ${status}: ${pr.title} (${pr.html_url})`);
    }
  }

  res.status(200).send("ok");
}
```

---

## Slack Client (src/slack/index.ts)
```ts
import { WebClient } from "@slack/web-api";

const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

export async function postToSlack(channel: string, text: string) {
  await slack.chat.postMessage({ channel, text });
}
```

---

## Express Setup (src/app.ts)
```ts
import express from "express";
import bodyParser from "body-parser";
import { jiraWebhook } from "./integrations/jira";
import { githubWebhook } from "./integrations/github";

const app = express();
app.use(bodyParser.json());

app.post("/webhook/jira", jiraWebhook);
app.post("/webhook/github", githubWebhook);

app.get("/health", (_, res) => res.json({ status: "ok" }));

app.listen(process.env.PORT || 3000, () => {
  console.log("MVP bot server running...");
});
```

---

## Event Schema
All incoming events are normalized before being stored in Postgres.

**Event fields:**
- `id`: UUID  
- `source`: "jira" | "github"  
- `type`: event type (e.g. "status_changed", "pr_opened")  
- `project`: project identifier (e.g. "ENG")  
- `payload`: raw event payload (JSON)  
- `created_at`: timestamp  
- `processed`: boolean (has the agent acted on it?)  

---

## Database Schema (Postgres)
```sql
CREATE TABLE events (
  id UUID PRIMARY KEY,
  source TEXT NOT NULL,
  type TEXT NOT NULL,
  project TEXT,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  processed BOOLEAN DEFAULT FALSE
);

---

## Aent Brain (src/slack/processor.ts)

## Next Steps
- [ ] Deploy Express app to Heroku / Cloud Run.
- [ ] Configure Slack bot token & signing secret.
- [ ] Provision a Postgres DB (Heroku Postgres, Supabase, or RDS).
- [ ] Register Jira webhook for issue updates.
- [ ] Register GitHub webhook for PR events.
- [ ] Verify Slack messages for both integrations.

Once this MVP is solid, we can add:
- Persistence (DB for logs, mappings).
- Commands (e.g., `/secp blocker`).
- Confluence + meeting transcript support.
- MCP server integration.

---

*End of claude.md (Basic MVP)*
```