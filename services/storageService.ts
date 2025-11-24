import { Startup, ChatSession, Message } from '../types';
import { SEED_STARTUPS } from '../constants';
import { supabase, isSupabaseConfigured } from './supabaseClient';

export const StorageService = {
  // Init: Check connection or seed if empty (optional logic)
  init: async () => {
    if (!isSupabaseConfigured) return;

    try {
      const { data, error } = await supabase.from('startups').select('id').limit(1);
      if (!error && (!data || data.length === 0)) {
        // Seed initial data if DB is empty
        for (const s of SEED_STARTUPS) {
          await supabase.from('startups').insert({ id: s.id, data: s });
        }
      }
    } catch (e) {
      console.error("Supabase init error:", e);
    }
  },

  getStartups: async (): Promise<Startup[]> => {
    if (!isSupabaseConfigured) return SEED_STARTUPS;

    const { data, error } = await supabase.from('startups').select('*');
    if (error || !data) {
        // Fallback to seed data if fetch fails (e.g. invalid keys)
        return SEED_STARTUPS;
    }
    return data.map((row: any) => row.data as Startup);
  },

  getMyStartup: async (): Promise<Startup | undefined> => {
    if (!isSupabaseConfigured) return SEED_STARTUPS[0];

    // In this demo, assuming ID '1' is the current user's startup
    const { data, error } = await supabase.from('startups').select('*').eq('id', '1').single();
    if (error || !data) return SEED_STARTUPS[0];
    return data.data as Startup;
  },

  saveStartup: async (updatedStartup: Startup) => {
    if (!isSupabaseConfigured) return;

    await supabase.from('startups').upsert({
      id: updatedStartup.id,
      data: updatedStartup
    });
  },

  getChats: async (): Promise<ChatSession[]> => {
    if (!isSupabaseConfigured) return [];

    const { data, error } = await supabase.from('chats').select('*');
    if (error || !data) return [];
    return data.map((row: any) => row.data as ChatSession);
  },

  saveChats: async (chats: ChatSession[]) => {
    if (!isSupabaseConfigured) return;

    // Upsert all chats
    const updates = chats.map(c => ({ id: c.id, data: c }));
    await supabase.from('chats').upsert(updates);
  },

  saveChatSession: async (chat: ChatSession) => {
    if (!isSupabaseConfigured) return;
    await supabase.from('chats').upsert({ id: chat.id, data: chat });
  },

  getMessages: async (chatId: string): Promise<Message[]> => {
    if (!isSupabaseConfigured) return [];

    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('chat_id', chatId)
      .order('created_at', { ascending: true });
      
    if (error || !data) return [];
    return data.map((row: any) => row.data as Message);
  },

  addMessage: async (msg: Message, chatId: string) => {
    if (!isSupabaseConfigured) return;

    await supabase.from('messages').insert({
      id: msg.id,
      chat_id: chatId,
      data: msg,
      created_at: new Date().toISOString()
    });
  },
  
  subscribeToMessages: (chatId: string, callback: (msg: Message) => void) => {
    if (!isSupabaseConfigured) return null;

    const channel = supabase
      .channel(`chat:${chatId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `chat_id=eq.${chatId}`
        },
        (payload) => {
          if (payload.new && payload.new.data) {
             callback(payload.new.data as Message);
          }
        }
      )
      .subscribe();
      
    return channel;
  },
  
  shareStartup: async (startup: Startup): Promise<boolean> => {
    const shareData = {
      title: `Check out ${startup.name} on ConnectUp`,
      text: `${startup.name}: ${startup.oneLiner}`,
      url: window.location.href,
    };

    let success = false;

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        success = true;
      } catch (error) {
        console.debug('Share cancelled or failed:', error);
        return false;
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${shareData.text} - ${shareData.url}`);
        alert('Profile link copied to clipboard!');
        success = true;
      } catch (err) {
        try {
           window.prompt("Copy link:", `${shareData.text} - ${shareData.url}`);
           success = true;
        } catch (e) {
           return false;
        }
      }
    }

    if (success && isSupabaseConfigured) {
       // Optimistic update locally? No, strictly async now.
       const currentStartupData = await StorageService.getMyStartup();
       if (currentStartupData && currentStartupData.id === startup.id) {
           currentStartupData.metrics.shares = (currentStartupData.metrics.shares || 0) + 1;
           await StorageService.saveStartup(currentStartupData);
       } else {
          // If we are sharing someone else's startup (Investor view)
          const { data } = await supabase.from('startups').select('*').eq('id', startup.id).single();
          if (data) {
             const s = data.data as Startup;
             s.metrics.shares = (s.metrics.shares || 0) + 1;
             await supabase.from('startups').update({ data: s }).eq('id', s.id);
          }
       }
    }
    
    return success;
  }
};