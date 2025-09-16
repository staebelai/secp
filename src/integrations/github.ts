import { Request, Response } from 'express';
import { saveEvent } from '../db';

export async function githubWebhook(req: Request, res: Response) {
  try {
    const event = req.headers['x-github-event'];
    const pr = req.body.pull_request;

    if (event === 'pull_request') {
      if (['opened', 'closed'].includes(req.body.action)) {
        await saveEvent({
          source: 'github',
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
    }

    res.status(200).send('ok');
  } catch (error) {
    console.error('Error handling GitHub webhook:', error);
    res.status(500).send('Error processing webhook');
  }
}