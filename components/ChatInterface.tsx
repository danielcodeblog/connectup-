import React, { useState, useRef, useEffect } from 'react';
import { Send, Video, Mic, Trash2, Play, Pause, ChevronLeft, Paperclip, FileText, ExternalLink, Check, CheckCheck, MoreVertical, Phone } from 'lucide-react';
import { UserRole, Message, ChatSession } from '../types';
import { StorageService } from '../services/storageService';

interface ChatInterfaceProps {
  role: UserRole;
  activeStartupId?: string | null;
  soundEnabled?: boolean;
  readReceiptsEnabled?: boolean;
  onChatStateChange?: (isOpen: boolean) => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  role, 
  activeStartupId,
  soundEnabled = true,
  readReceiptsEnabled = true,
  onChatStateChange
}) => {
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  
  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const recordingTimerRef = useRef<number | null>(null);

  // Audio Playback State
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize Audio
  useEffect(() => {
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3'); 
  }, []);

  const playSendSound = () => {
    if (soundEnabled && audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(e => console.log('Audio play failed', e));
    }
  };

  // Load Chats
  useEffect(() => {
    const loadChats = async () => {
        const c = await StorageService.getChats();
        setChats(c);
    };
    loadChats();
  }, []);

  // Handle Chat Selection State for Parent
  useEffect(() => {
    if (onChatStateChange) {
      onChatStateChange(!!selectedChatId);
    }
  }, [selectedChatId, onChatStateChange]);

  // Handle Match - ensuring we create/find chat async
  useEffect(() => {
    const handleActiveStartup = async () => {
        if (activeStartupId) {
            const existingChat = chats.find(c => c.startupId === activeStartupId);
            if (existingChat) {
                setSelectedChatId(existingChat.id);
            } else {
                const startups = await StorageService.getStartups();
                const startup = startups.find(s => s.id === activeStartupId);
                if (startup) {
                    const newChatId = `new_${Date.now()}`;
                    const newChat: ChatSession = {
                        id: newChatId,
                        startupId: startup.id,
                        startupName: startup.name,
                        avatarUrl: startup.founder.avatarUrl,
                        lastMessage: 'Start the conversation...',
                        timestamp: new Date().toISOString(),
                        unread: 0
                    };
                    // Update local state and DB
                    const updatedChats = [newChat, ...chats];
                    setChats(updatedChats);
                    await StorageService.saveChatSession(newChat);
                    setSelectedChatId(newChatId);
                }
            }
        }
    };
    handleActiveStartup();
  }, [activeStartupId, chats.length]);

  // Load Messages & Subscribe to Realtime
  useEffect(() => {
    const loadMessages = async () => {
        if (selectedChatId) {
            const msgs = await StorageService.getMessages(selectedChatId);
            setMessages(msgs);
        }
    };
    loadMessages();

    // Subscribe to new messages
    let subscription: any = null;
    if (selectedChatId) {
        subscription = StorageService.subscribeToMessages(selectedChatId, (newMsg) => {
             setMessages(prev => {
                // Prevent duplicates if we receive our own message back via realtime
                if (prev.some(m => m.id === newMsg.id)) return prev;
                return [...prev, newMsg];
             });
        });
    }

    return () => {
        if (subscription) subscription.unsubscribe();
    };
  }, [selectedChatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedChatId, isRecording]);

  const selectedChat = chats.find(c => c.id === selectedChatId);

  // Send Logic
  const handleSendText = async () => {
    if (!input.trim() || !selectedChatId) return;
    playSendSound();
    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'me',
      text: input,
      type: 'text',
      timestamp: new Date().toISOString(),
      isMe: true
    };
    setMessages(prev => [...prev, newMessage]);
    await StorageService.addMessage(newMessage, selectedChatId);
    setInput('');
  };

  const handleSendMeet = async () => {
    if (!selectedChatId) return;
    playSendSound();
    const meetId = Math.random().toString(36).substring(2, 12);
    const meetUrl = `https://meet.google.com/${meetId}`;
    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'me',
      text: `Let's meet: ${meetUrl}`,
      type: 'text',
      timestamp: new Date().toISOString(),
      isMe: true
    };
    setMessages(prev => [...prev, newMessage]);
    await StorageService.addMessage(newMessage, selectedChatId);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && selectedChatId) {
      const file = e.target.files[0];
      if (file.size > 10 * 1024 * 1024) {
        alert("File too large (Max 10MB)");
        return;
      }
      playSendSound();
      const newMessage: Message = {
        id: Date.now().toString(),
        senderId: 'me',
        type: 'document',
        fileName: file.name,
        fileSize: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        timestamp: new Date().toISOString(),
        isMe: true
      };
      setMessages(prev => [...prev, newMessage]);
      await StorageService.addMessage(newMessage, selectedChatId);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleStartRecording = () => {
    setIsRecording(true);
    setRecordingDuration(0);
    recordingTimerRef.current = window.setInterval(() => {
      setRecordingDuration(d => d + 1);
    }, 1000);
  };

  const handleCancelRecording = () => {
    setIsRecording(false);
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    setRecordingDuration(0);
  };

  const handleSendRecording = async () => {
    if (!selectedChatId) return;
    playSendSound();
    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'me',
      type: 'audio',
      duration: recordingDuration || 1, 
      timestamp: new Date().toISOString(),
      isMe: true
    };
    setMessages(prev => [...prev, newMessage]);
    await StorageService.addMessage(newMessage, selectedChatId);
    handleCancelRecording();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const toggleAudio = (id: string) => {
    setPlayingAudioId(playingAudioId === id ? null : id);
  };

  const renderTextWithLinks = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);
    return parts.map((part, i) => {
      if (part.match(urlRegex)) {
        return (
          <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-600 underline font-medium inline-flex items-center">
            {part.includes('meet.google.com') ? 'Join Meeting' : 'Link'}
            <ExternalLink size={12} className="ml-1" />
          </a>
        );
      }
      return part;
    });
  };

  const parseDate = (d: string | Date) => typeof d === 'string' ? new Date(d) : d;

  // List View
  if (!selectedChatId) {
    return (
      <div className="h-full bg-white flex flex-col font-sans">
         <div className="px-6 py-4 sticky top-0 bg-white/80 backdrop-blur-md z-10 border-b border-gray-100">
           <h2 className="text-2xl font-bold tracking-tight">Messages</h2>
         </div>
         <div className="flex-1 overflow-y-auto pb-24">
          {chats.length > 0 ? chats.map(chat => (
            <div 
              key={chat.id}
              onClick={() => setSelectedChatId(chat.id)}
              className="px-6 py-5 flex items-center active:bg-gray-50 transition-colors border-b border-gray-50 last:border-0 cursor-pointer group hover:bg-gray-50/50"
            >
              <div className="relative mr-5">
                <img src={chat.avatarUrl} alt={chat.startupName} className="w-14 h-14 rounded-full object-cover shadow-sm group-hover:scale-105 transition-transform" />
                {chat.unread > 0 && (
                  <div className="absolute -top-1 -right-1 bg-black text-white text-[10px] min-w-[20px] h-5 flex items-center justify-center rounded-full font-bold border-2 border-white shadow-sm">
                    {chat.unread}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-base text-gray-900 group-hover:text-black transition-colors">{chat.startupName}</h3>
                  <span className="text-xs text-gray-400 font-medium">
                    {parseDate(chat.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                </div>
                <p className={`text-sm truncate leading-relaxed ${chat.unread > 0 ? 'text-black font-semibold' : 'text-gray-500'}`}>
                  {chat.lastMessage}
                </p>
              </div>
            </div>
          )) : (
              <div className="p-12 text-center text-gray-400">
                  <p className="font-medium">No conversations yet.</p>
              </div>
          )}
         </div>
      </div>
    );
  }

  // Chat View
  return (
    <div className="flex flex-col h-full bg-white relative z-50 font-sans">
      {/* Header */}
      <div className="px-4 py-3 bg-white/90 backdrop-blur-xl border-b border-gray-100 flex justify-between items-center shadow-sm sticky top-0 z-20 safe-area-top supports-[backdrop-filter]:bg-white/70">
        <div className="flex items-center">
          <button 
             onClick={() => setSelectedChatId(null)}
             className="p-2 -ml-2 text-gray-900 hover:bg-gray-100 rounded-full mr-1 transition-colors"
          >
             <ChevronLeft size={24} />
          </button>
          <div className="relative">
             <img src={selectedChat?.avatarUrl} alt="avatar" className="w-10 h-10 rounded-full mr-3 border border-gray-100 object-cover" />
             <div className="absolute bottom-0 right-3 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
          </div>
          <div>
            <h3 className="font-bold text-sm leading-tight text-gray-900">{selectedChat?.startupName}</h3>
            <span className="text-xs text-gray-400 font-medium">Online</span>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <button className="p-2.5 text-gray-400 hover:text-black hover:bg-gray-50 rounded-full transition-colors"><Phone size={20} /></button>
          <button 
            onClick={handleSendMeet}
            className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
          >
            <Video size={22} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
        {messages.map((msg, i) => (
          <div key={msg.id} className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
            {!msg.isMe && (
               <img src={selectedChat?.avatarUrl} className="w-8 h-8 rounded-full self-end mr-2 border border-gray-200 shadow-sm" alt="" />
            )}
            
            <div className={`max-w-[80%] shadow-sm relative ${
              msg.isMe 
                ? 'bg-black text-white rounded-[20px] rounded-tr-sm' 
                : 'bg-white text-gray-900 border border-gray-100 rounded-[20px] rounded-tl-sm'
            }`}>
              {/* Message Content Render Logic same as before */}
              <div className="px-4 py-2.5 relative">
                  <p className="text-[15px] leading-relaxed whitespace-pre-wrap pr-4 font-medium">
                    {renderTextWithLinks(msg.text || '')}
                  </p>
                  
                  {msg.isMe && readReceiptsEnabled && (
                    <div className="absolute bottom-1 right-2 text-white/40">
                      <CheckCheck size={12} />
                    </div>
                  )}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} className="h-2" />
      </div>

      {/* Input Area */}
      <div className="p-3 bg-white border-t border-gray-100 safe-area-bottom sticky bottom-0 z-30">
          <div className="flex items-end space-x-2 bg-gray-50 border border-gray-100 rounded-[28px] p-1.5 pl-2 focus-within:border-black/10 focus-within:bg-white focus-within:shadow-md transition-all">
             <input type="file" ref={fileInputRef} className="hidden" accept=".pdf,.doc,.docx,.txt" onChange={handleFileSelect} />
             <button onClick={() => fileInputRef.current?.click()} className="p-2.5 text-gray-400 hover:text-black rounded-full hover:bg-gray-100 transition-colors mb-0.5"><Paperclip size={20} /></button>

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendText(); } }}
              placeholder="Type a message..."
              rows={1}
              className="flex-1 bg-transparent border-none focus:ring-0 text-[15px] py-3 px-0 resize-none max-h-24 placeholder-gray-400 font-medium"
              style={{ minHeight: '44px' }}
            />
            
            {input.trim() ? (
              <button onClick={handleSendText} className="p-3 bg-black text-white rounded-full hover:scale-105 active:scale-95 transition-all shadow-md self-end"><Send size={18} /></button>
            ) : (
              <button onClick={handleStartRecording} className="p-3 bg-black text-white rounded-full hover:bg-gray-900 hover:scale-105 active:scale-95 transition-all shadow-md self-end"><Mic size={20} /></button>
            )}
          </div>
      </div>
    </div>
  );
};