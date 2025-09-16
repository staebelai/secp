import { WebClient } from '@slack/web-api';

const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

export async function postToSlack(channel: string, text: string) {
  try {
    await slack.chat.postMessage({ channel, text });
    console.log(`Posted to ${channel}: ${text}`);
  } catch (error) {
    console.error('Error posting to Slack:', error);
  }
}