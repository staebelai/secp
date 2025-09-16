import { getUnprocessedEvents, markEventProcessed } from "../db";
import { postToSlack } from "../slack";

export async function processEvents() {
  const events = await getUnprocessedEvents();

  for (const event of events) {
    let message: string | null = null;
    let channel = "#proj-eng-status";

    if (event.source === "jira" && event.type === "status_changed") {
      if (event.payload.to === "Blocked") {
        channel = "#proj-blockers";
        message = `🚨 Blocker: ${event.payload.issueKey} is now Blocked (assignee: ${event.payload.assignee || "unassigned"})`;
      } else {
        message = `📌 ${event.payload.issueKey} moved: ${event.payload.from} → ${event.payload.to}`;
      }
    }

    if (event.source === "github" && event.type.startsWith("pr_")) {
      channel = "#proj-eng-prs";
      if (event.type === "pr_opened") {
        message = `🔹 PR opened: ${event.payload.title} by ${event.payload.user} (${event.payload.url})`;
      }
      if (event.type === "pr_closed") {
        const status = event.payload.merged ? "merged" : "closed";
        message = `✅ PR ${status}: ${event.payload.title} (${event.payload.url})`;
      }
    }

    if (message) {
      await postToSlack(channel, message);
      await markEventProcessed(event.id);
    }
  }
}
