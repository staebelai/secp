import { Request, Response } from 'express';
import { saveEvent } from '../db';

export async function jiraWebhook(req: Request, res: Response) {
  try {
    const { issue, changelog } = req.body;

    if (changelog && changelog.items) {
      const statusChange = changelog.items.find((i: any) => i.field === 'status');
      if (statusChange) {
        await saveEvent({
          source: 'jira',
          type: 'status_changed',
          project: issue.fields.project.key,
          payload: {
            issueKey: issue.key,
            from: statusChange.fromString,
            to: statusChange.toString,
            assignee: issue.fields.assignee?.displayName
          }
        });
      }
    }

    res.status(200).send('ok');
  } catch (error) {
    console.error('Error handling Jira webhook:', error);
    res.status(500).send('Error processing webhook');
  }
}