export enum UserRole {
  FOUNDER = 'FOUNDER',
  INVESTOR = 'INVESTOR'
}

export type AppState = 'SPLASH' | 'ONBOARDING' | 'AUTH' | 'MAIN_APP';

export interface FundingRound {
  id: string;
  round: string;
  amount: string;
  date: string;
  investor: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatarUrl: string;
}

export interface Startup {
  id: string;
  name: string;
  oneLiner: string;
  description: string;
  industry: string;
  fundingStage: string;
  askAmount: number;
  imageUrl: string;
  videoUrl?: string;
  tags: string[];
  founder: {
    name: string;
    avatarUrl: string;
    role: string;
  };
  metrics: {
    mrr?: number;
    users?: number;
    growth?: number;
    shares?: number; // Added shares
    views?: number;
    likes?: number;
  };
  fundingHistory?: FundingRound[]; // Added funding history
  team?: TeamMember[]; // Added team
}

export interface Message {
  id: string;
  senderId: string;
  text?: string;
  type: 'text' | 'audio' | 'document';
  duration?: number; // in seconds
  fileName?: string;
  fileSize?: string;
  timestamp: Date | string; // Allow string for JSON serialization
  isMe: boolean;
}

export interface ChatSession {
  id: string;
  startupId?: string;
  startupName: string;
  avatarUrl: string;
  lastMessage: string;
  timestamp: Date | string;
  unread: number;
}