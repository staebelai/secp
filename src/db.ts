import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export interface Event {
  id: string;
  source: 'jira' | 'github';
  type: string;
  project?: string;
  payload: Record<string, any>;
  created_at: Date;
  processed: boolean;
}

export async function saveEvent(eventData: {
  source: 'jira' | 'github';
  type: string;
  project?: string;
  payload: Record<string, any>;
}): Promise<string> {
  const id = uuidv4();
  const query = `
    INSERT INTO events (id, source, type, project, payload, created_at, processed)
    VALUES ($1, $2, $3, $4, $5, NOW(), FALSE)
    RETURNING id
  `;
  
  const values = [id, eventData.source, eventData.type, eventData.project, JSON.stringify(eventData.payload)];
  
  try {
    await pool.query(query, values);
    return id;
  } catch (error) {
    console.error('Error saving event:', error);
    throw error;
  }
}

export async function getUnprocessedEvents(): Promise<Event[]> {
  const query = `
    SELECT id, source, type, project, payload, created_at, processed
    FROM events
    WHERE processed = FALSE
    ORDER BY created_at ASC
  `;
  
  try {
    const result = await pool.query(query);
    return result.rows.map(row => ({
      ...row,
      payload: JSON.parse(row.payload),
    }));
  } catch (error) {
    console.error('Error getting unprocessed events:', error);
    throw error;
  }
}

export async function markEventProcessed(eventId: string): Promise<void> {
  const query = 'UPDATE events SET processed = TRUE WHERE id = $1';
  
  try {
    await pool.query(query, [eventId]);
  } catch (error) {
    console.error('Error marking event as processed:', error);
    throw error;
  }
}

export async function initDatabase(): Promise<void> {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS events (
      id UUID PRIMARY KEY,
      source TEXT NOT NULL,
      type TEXT NOT NULL,
      project TEXT,
      payload JSONB NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      processed BOOLEAN DEFAULT FALSE
    )
  `;
  
  try {
    await pool.query(createTableQuery);
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}

export { pool };