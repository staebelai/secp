# SECP MVP Bot

Basic MVP Bot Backend - Express.js + Slack bot that integrates with **Slack**, **Jira**, and **GitHub**.

## Features

- **Jira Integration**: Receives webhook notifications when Jira issues change status and posts updates to Slack
- **GitHub Integration**: Receives webhook notifications when PRs are opened/closed/merged and posts updates to Slack
- **No Database**: Simple stateless webhook processing
- **TypeScript**: Type-safe development

## Tech Stack

- **Node.js** with **TypeScript**
- **Express.js** for HTTP server
- **Slack Web API** for posting messages
- **Axios** for HTTP requests

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Copy `.env` and configure your Slack bot token:
   ```bash
   SLACK_BOT_TOKEN=xoxb-your-bot-token-here
   PORT=3000
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

## API Endpoints

### Health Check
- `GET /health` - Returns `{ status: "ok" }`

### Webhooks
- `POST /webhook/jira` - Jira webhook for issue status changes
- `POST /webhook/github` - GitHub webhook for PR events

## Slack Integration

The bot posts to these channels:
- `#proj-eng-status` - Jira issue status updates
- `#proj-eng-prs` - GitHub PR updates

### Slack App Setup
1. Create a Slack app at [api.slack.com](https://api.slack.com)
2. Add OAuth scopes: `chat:write`, `channels:read`
3. Install the app to your workspace
4. Copy the bot token to your `.env` file

## Webhook Setup

### Jira Webhooks
1. Go to Jira → System → Webhooks
2. Create webhook with URL: `https://your-server.com/webhook/jira`
3. Select events: `Issue Updated`, `Issue Transitioned`

### GitHub Webhooks
1. Go to your GitHub repository → Settings → Webhooks
2. Create webhook with URL: `https://your-server.com/webhook/github`
3. Select events: `Pull requests`
4. Content type: `application/json`

## Example Messages

**Jira Status Change:**
```
Jira issue *PROJ-123* changed status: In Progress → Done
```

**GitHub PR Opened:**
```
🔹 PR opened: Fix authentication bug by john-doe (https://github.com/org/repo/pull/45)
```

**GitHub PR Merged:**
```
✅ PR merged: Fix authentication bug (https://github.com/org/repo/pull/45)
```

## Development

- `npm run dev` - Start with hot reload
- `npm run build` - Build TypeScript
- `npm run watch` - Watch mode with ts-node

## Deployment

Deploy to any Node.js hosting platform:
- Heroku
- Google Cloud Run
- AWS Lambda
- Railway
- Vercel

Make sure to set the `SLACK_BOT_TOKEN` environment variable in your deployment platform.

## Next Steps

Once this MVP is working, you can add:
- Database persistence for logs and mappings
- Slash commands (e.g., `/secp status`)
- Confluence integration for decision logging
- Meeting transcript processing
- More sophisticated message formatting

## License

ISC