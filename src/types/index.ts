// Custom type definitions for the SECP Bot

export interface BlockerData {
  component: string;
  summary: string;
  impact: 'low' | 'medium' | 'high' | 'critical';
  dueBy?: string;
  createdBy: string;
  teamId?: string;
  projectId?: string;
}

export interface PRData {
  number: number;
  title: string;
  author: string;
  repository: string;
  url: string;
  branch: string;
  status: 'opened' | 'updated' | 'closed' | 'merged' | 'ready_for_review';
  reviewers?: string[];
  checks?: PRCheck[];
}

export interface PRCheck {
  name: string;
  status: 'pending' | 'success' | 'failure';
  conclusion?: string;
  url?: string;
}

export interface DecisionData {
  summary: string;
  context: string;
  options: string[];
  decision: string;
  rationale: string;
  stakeholders: string[];
  channelId: string;
  messageTs: string;
  createdBy: string;
  projectId?: string;
}

export interface JiraTicket {
  id: string;
  key: string;
  url: string;
}

export interface TranscriptAnalysis {
  actionItems: ActionItem[];
  blockers: TranscriptBlocker[];
  decisions: TranscriptDecision[];
  keyPoints: string[];
}

export interface ActionItem {
  task: string;
  assignee?: string;
  dueDate?: string;
  priority: 'low' | 'medium' | 'high';
  context: string;
}

export interface TranscriptBlocker {
  summary: string;
  component: string;
  impact: 'low' | 'medium' | 'high' | 'critical';
  context: string;
}

export interface TranscriptDecision {
  summary: string;
  decision: string;
  context: string;
  stakeholders: string[];
}