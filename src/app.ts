import express from 'express';
import { jiraWebhook } from './integrations/jira';
import { githubWebhook } from './integrations/github';
import { initDatabase } from './db';
import { processEvents } from './agent/processor';

const app = express();

// Middleware
app.use(express.json());

// Webhook routes
app.post('/webhook/jira', jiraWebhook);
app.post('/webhook/github', githubWebhook);

// Health check
app.get('/health', (_, res) => res.json({ status: 'ok' }));

// Initialize database and start event processing
async function startServer() {
  try {
    await initDatabase();
    console.log('Database initialized');
    
    // Process events every 30 seconds
    setInterval(async () => {
      try {
        await processEvents();
      } catch (error) {
        console.error('Error processing events:', error);
      }
    }, 30000);
    
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log('MVP bot server running on port', PORT);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();