import { Startup, ChatSession, Message } from './types';

// Seed data used ONLY to initialize LocalStorage if empty.
// Cleaned for production readiness.
export const SEED_STARTUPS: Startup[] = [
  {
    id: '1',
    name: 'My Startup',
    oneLiner: 'Edit your pitch to showcase your value proposition here.',
    description: 'Go to the Founder Dashboard to update your pitch deck, video, and details. This content will be visible to investors.',
    industry: 'Uncategorized',
    fundingStage: 'Idea',
    askAmount: 0,
    imageUrl: 'https://picsum.photos/600/800?grayscale',
    videoUrl: '', // No mock video
    tags: ['New'],
    founder: {
      name: 'Founder',
      avatarUrl: 'https://picsum.photos/100/100',
      role: 'CEO'
    },
    metrics: {
      mrr: 0,
      growth: 0,
      views: 0,
      likes: 0,
      shares: 0
    },
    fundingHistory: [],
    team: [
      { id: '1', name: 'Founder', role: 'CEO', avatarUrl: 'https://picsum.photos/100/100' }
    ]
  }
];

export const SEED_CHATS: ChatSession[] = [];

export const SEED_MESSAGES: Message[] = [];