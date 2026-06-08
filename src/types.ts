/**
 * LeadFlow AI Data Models
 */

export interface GoogleSession {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number; // timestamp
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  googleConnected: boolean;
}

export interface LeadAnalysis {
  summary: string;
  challenges: string;
  observations: string;
  opportunities: string;
}

export interface LeadCampaign {
  subject: string;
  body: string;
}

export interface LeadEmails {
  email1: LeadCampaign;
  followUp1: LeadCampaign;
  followUp2: LeadCampaign;
  followUp3: LeadCampaign;
}

export interface Lead {
  id: string;
  user_id: string;
  name: string;
  company: string;
  email: string;
  website: string;
  industry: string;
  notes: string;
  status: 'New' | 'Contacted' | 'Replied' | 'Interested' | 'Meeting Booked' | 'Not Interested';
  ai_analysis?: LeadAnalysis;
  emails?: LeadEmails;
  last_contact_date?: string;
  reply_status?: string;
  google_doc_url?: string;
  workspace_sheet_row?: number; // Row index in imported sheet
  campaign_state?: 'Unstarted' | 'Running' | 'Paused' | 'Stopped';
  thread_id?: string;
  messages?: Message[];
}

export interface Campaign {
  id: string;
  user_id: string;
  name: string;
  status: 'Active' | 'Paused' | 'Completed';
  leads_count: number;
  sent_count: number;
  reply_count: number;
  created_at: string;
}

export interface Message {
  id: string;
  lead_id: string;
  campaign_id: string;
  type: 'initial' | 'followup1' | 'followup2' | 'followup3';
  subject: string;
  body: string;
  status: 'pending' | 'scheduled' | 'sent' | 'failed' | 'paused';
  scheduled_at?: string;
  sent_at?: string;
  thread_id?: string;
}

export interface Reply {
  id: string;
  lead_id: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  message: string;
  received_at: string;
  subject?: string;
}

export interface AISettings {
  business_description: string;
  services_offered: string;
  website_url: string;
  tone_of_voice: 'Professional' | 'Friendly' | 'Formal' | 'Direct';
  warmup_enabled?: boolean;
  warmup_frequency?: 'Low' | 'Medium' | 'High';
}
