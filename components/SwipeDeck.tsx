import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  X, Volume2, VolumeX, RotateCcw, Share2, Sparkles, ArrowUpRight, 
  ChevronDown, FileText, Users, Calendar, CheckCircle2, MessageSquare, Briefcase, Heart 
} from 'lucide-react';
import { StorageService } from '../services/storageService';
import { Startup } from '../types';

interface SwipeDeckProps {
  onMatch?: (startup: Startup) => void;
}

export const SwipeDeck: React.FC<SwipeDeckProps> = ({ onMatch }) => {
  // Discover/Swipe State
  const [cards, setCards] = useState<Startup[]>([]);
  const [currentInfoOpen, setCurrentInfoOpen] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [matchedStartup, setMatchedStartup] = useState<Startup | null>(null);
  
  // Drag Physics State
  const [dragStart, setDragStart] = useState<{x: number, y: number} | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [swipeResult, setSwipeResult] = useState<'left' | 'right' | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);

  // Initial Load
  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = async () => {
    const data = await StorageService.getStartups();
    setCards(data);
  };

  const activeIndex = cards.length - 1;
  const activeCard = cards[activeIndex];
  const nextCard = cards[activeIndex - 1];

  // Colors
  const COLOR_LIKE = '#10B981'; // Emerald
  const COLOR_PASS = '#EF4444'; // Red

  // Reset state when active card changes
  useEffect(() => {
    setVideoLoaded(false);
    setSwipeResult(null);
    setDragOffset({ x: 0, y: 0 });
    setIsPlaying(true);
    
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.load();
      setTimeout(() => {
        videoRef.current?.play().catch(() => {});
      }, 100);
    }
  }, [activeCard?.id]);

  // --- DRAG HANDLERS ---
  const handleStart = (clientX: number, clientY: number) => {
    if (currentInfoOpen || matchedStartup) return;
    setDragStart({ x: clientX, y: clientY });
    setIsDragging(true);
  };

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!dragStart || !isDragging) return;
    const x = clientX - dragStart.x;
    const y = clientY - dragStart.y;
    setDragOffset({ x, y });
  }, [dragStart, isDragging]);

  const handleEnd = () => {
    setIsDragging(false);
    setDragStart(null);
    const threshold = 100;
    const velocity = dragOffset.x; 

    if (velocity > threshold) {
      confirmSwipe('right');
    } else if (velocity < -threshold) {
      confirmSwipe('left');
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  };

  const confirmSwipe = (direction: 'left' | 'right') => {
    setSwipeResult(direction);
    const endX = direction === 'right' ? window.innerWidth + 200 : -window.innerWidth - 200;
    setDragOffset({ x: endX, y: dragOffset.y + 50 }); 

    setTimeout(() => {
      const cardThatWasSwiped = activeCard;
      // Optimistic update
      const newCards = [...cards];
      newCards.pop();
      setCards(newCards);
      
      setCurrentInfoOpen(false);
      if (direction === 'right') {
        setMatchedStartup(cardThatWasSwiped);
        // Refresh to ensure sync
        // refreshData(); 
      }
    }, 300);
  };

  // --- EVENTS ---
  const onTouchStart = (e: React.TouchEvent) => handleStart(e.touches[0].clientX, e.touches[0].clientY);
  const onTouchMove = (e: React.TouchEvent) => handleMove(e.touches[0].clientX, e.touches[0].clientY);
  const onMouseDown = (e: React.MouseEvent) => handleStart(e.clientX, e.clientY);
  
  useEffect(() => {
    const handleWindowMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const handleWindowMouseUp = () => handleEnd();

    if (isDragging) {
      window.addEventListener('mousemove', handleWindowMouseMove);
      window.addEventListener('mouseup', handleWindowMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
    };
  }, [isDragging, handleMove]);

  // --- ACTIONS ---
  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMuted(!isMuted);
  };

  const handleShare = async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (activeCard) {
          const btn = e.currentTarget as HTMLButtonElement;
          btn.style.transform = 'scale(0.9)';
          setTimeout(() => btn.style.transform = 'scale(1)', 150);
          await StorageService.shareStartup(activeCard);
      }
  };

  const handleSendMessage = () => {
    if (matchedStartup && onMatch) {
      onMatch(matchedStartup);
    }
    setMatchedStartup(null);
  };

  // Physics & Visuals
  const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 375;
  const swipeProgress = Math.min(Math.abs(dragOffset.x) / (screenWidth / 2.5), 1); 
  const rotate = dragOffset.x * 0.05;
  const nextScale = 0.94 + (swipeProgress * 0.06);
  const likeOpacity = dragOffset.x > 0 ? swipeProgress : 0;
  const nopeOpacity = dragOffset.x < 0 ? swipeProgress : 0;

  // Glare Calculation
  const glareX = 50 + (dragOffset.x / screenWidth) * 40;
  const glareOpacity = Math.min(Math.abs(dragOffset.x) / 300, 0.4);

  return (
    <div className="h-full bg-gray-50 flex flex-col font-sans relative overflow-hidden">
      
      <div className="flex-1 relative overflow-hidden">
        
        {/* === DISCOVER CONTENT === */}
        <div className="h-full w-full flex flex-col items-center justify-center pb-24 safe-area-bottom pt-4">
            
            {!activeCard && !matchedStartup ? (
              <div className="text-center animate-in fade-in zoom-in duration-500 p-8">
                <div 
                  className="w-24 h-24 bg-white rounded-full flex items-center justify-center border border-gray-100 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.1)] mx-auto mb-6 group cursor-pointer hover:scale-110 transition-transform" 
                  onClick={refreshData}
                >
                   <RotateCcw size={32} className="text-black group-hover:-rotate-180 transition-transform duration-700" />
                </div>
                <h2 className="text-2xl font-black mb-2 tracking-tight text-gray-900">Queue Cleared</h2>
                <p className="text-gray-400 text-sm max-w-xs mx-auto font-medium">You've reviewed all active deals. Check back later for new deal flow.</p>
              </div>
            ) : (
              <div className="relative w-full h-full md:max-w-[400px] md:max-h-[700px] perspective-1000 px-4">
                
                {/* Next Card (Background) */}
                {nextCard && (
                  <div className="absolute inset-0 z-0 flex items-center justify-center transition-transform duration-100 px-4">
                    <div 
                      className="w-full h-full bg-white rounded-[40px] shadow-xl border border-gray-100 overflow-hidden relative opacity-100"
                      style={{ transform: `scale(${nextScale}) translateY(20px)` }}
                    >
                       <img src={nextCard.imageUrl} className="w-full h-full object-cover grayscale opacity-30" alt="" />
                       <div className="absolute inset-0 bg-gray-50/50"></div>
                    </div>
                  </div>
                )}

                {/* Active Card */}
                {activeCard && (
                  <div 
                    className={`absolute inset-0 z-20 flex items-center justify-center px-4 ${isDragging ? '' : 'transition-transform duration-500 cubic-bezier(0.175, 0.885, 0.32, 1.1)'}`}
                    style={{
                      transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${rotate}deg)`,
                      cursor: isDragging ? 'grabbing' : 'grab'
                    }}
                    onTouchStart={onTouchStart}
                    onTouchMove={onTouchMove}
                    onTouchEnd={handleEnd}
                    onMouseDown={onMouseDown}
                  >
                    <div className="w-full h-full bg-black rounded-[40px] overflow-hidden relative shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] border border-gray-800 ring-1 ring-white/10 group">
                      
                      {/* Media Layer */}
                      <div className="absolute inset-0 bg-gray-900">
                         <img 
                           src={activeCard.imageUrl} 
                           className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${videoLoaded ? 'opacity-0' : 'opacity-100'}`} 
                           alt=""
                         />
                         {activeCard.videoUrl && (
                            <video 
                                ref={videoRef}
                                src={activeCard.videoUrl} 
                                className={`w-full h-full object-cover transition-opacity duration-700 ${videoLoaded ? 'opacity-100' : 'opacity-0'}`}
                                loop muted={isMuted} playsInline autoPlay
                                onLoadedData={() => setVideoLoaded(true)}
                            />
                         )}
                         {/* Cinematic Gradient */}
                         <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent via-50% to-black/95 pointer-events-none"></div>
                         
                         {/* Dynamic Glare Effect */}
                         <div 
                           className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent pointer-events-none transition-opacity duration-200"
                           style={{ 
                             opacity: glareOpacity,
                             transform: `translateX(${glareX - 50}%) skewX(-15deg)`
                           }}
                         />
                      </div>

                      {/* Header Overlays */}
                      <div className="absolute top-6 left-6 right-6 flex justify-between items-start z-30" onMouseDown={e => e.stopPropagation()}>
                         <div className="px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-full border border-white/10 flex items-center shadow-lg">
                            <Sparkles size={12} className="text-emerald-400 mr-1.5" />
                            <span className="text-[10px] font-bold text-white uppercase tracking-wider">{activeCard.industry}</span>
                         </div>
                         <div className="flex flex-col gap-3">
                            <button onClick={toggleMute} className="w-10 h-10 bg-black/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/10 hover:bg-black/40 transition-colors">
                              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                            </button>
                            <button onClick={handleShare} className="w-10 h-10 bg-black/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/10 hover:bg-black/40 transition-colors">
                              <Share2 size={16} />
                            </button>
                         </div>
                      </div>

                      {/* Swipe Feedback - Neon Glows */}
                      <div className="absolute top-24 right-8 z-30 pointer-events-none transition-all duration-200" style={{ opacity: nopeOpacity, transform: `scale(${0.8 + nopeOpacity * 0.4}) rotate(12deg)` }}>
                         <div className="border-[5px] border-red-500 rounded-xl px-4 py-2 bg-red-500/10 backdrop-blur-sm shadow-[0_0_30px_rgba(239,68,68,0.4)]">
                            <span className="text-5xl font-black text-red-500 uppercase tracking-tighter drop-shadow-sm">PASS</span>
                         </div>
                      </div>
                      <div className="absolute top-24 left-8 z-30 pointer-events-none transition-all duration-200" style={{ opacity: likeOpacity, transform: `scale(${0.8 + likeOpacity * 0.4}) rotate(-12deg)` }}>
                         <div className="border-[5px] border-emerald-500 rounded-xl px-4 py-2 bg-emerald-500/10 backdrop-blur-sm shadow-[0_0_30px_rgba(16,185,129,0.4)]">
                            <span className="text-5xl font-black text-emerald-500 uppercase tracking-tighter drop-shadow-sm">DEAL</span>
                         </div>
                      </div>

                      {/* Bottom Info Card - Glass Panel */}
                      <div className="absolute bottom-0 left-0 w-full p-6 z-30 bg-gradient-to-t from-black via-black/80 to-transparent pt-20" onMouseDown={e => e.stopPropagation()}>
                         <div className="flex items-end justify-between mb-3">
                            <h2 className="text-4xl font-black text-white leading-none tracking-tight drop-shadow-lg">{activeCard.name}</h2>
                            <div className="flex flex-col items-end">
                                <span className="text-[10px] text-white/60 font-bold uppercase tracking-widest mb-0.5">Ask</span>
                                <span className="text-2xl font-black text-emerald-400 tracking-tighter">${(activeCard.askAmount / 1000000).toFixed(1)}M</span>
                            </div>
                         </div>
                         
                         <p className="text-white/80 text-sm font-medium line-clamp-2 mb-6 leading-relaxed drop-shadow-sm border-l-2 border-white/20 pl-3">
                           {activeCard.oneLiner}
                         </p>
                         
                         <div className="flex gap-4 mb-4">
                            <button 
                              onClick={() => confirmSwipe('left')}
                              className="flex-1 h-14 bg-gray-900/80 backdrop-blur-md rounded-2xl flex items-center justify-center text-red-400 font-bold border border-white/10 hover:bg-red-500/10 hover:border-red-500/30 transition-all active:scale-95 group"
                            >
                               <X size={24} className="group-hover:scale-110 transition-transform" />
                            </button>
                            <button 
                              onClick={() => confirmSwipe('right')}
                              className="flex-[2] h-14 bg-white text-black rounded-2xl flex items-center justify-center font-bold hover:scale-[1.02] transition-all shadow-xl active:scale-95 group"
                            >
                               <span className="mr-2 text-base">Connect</span>
                               <ArrowUpRight size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                            </button>
                         </div>
                         
                         <button 
                           onClick={() => setCurrentInfoOpen(true)}
                           className="w-full py-2 flex items-center justify-center space-x-1 text-white/40 hover:text-white transition-colors group"
                         >
                            <span className="text-[10px] font-bold uppercase tracking-widest">View Deal Memo</span>
                            <ChevronDown size={14} className="group-hover:translate-y-1 transition-transform" />
                         </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
        </div>
      </div>

      {/* === EXPANDED DEAL MEMO === */}
      {currentInfoOpen && activeCard && (
         <div className="absolute inset-0 z-50 flex flex-col animate-in slide-in-from-bottom duration-500 bg-white">
             {/* Sticky Header inside Modal */}
             <div className="absolute top-0 w-full z-20 flex justify-between items-center p-6 pt-safe-top">
                 <button 
                    onClick={() => setCurrentInfoOpen(false)}
                    className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-colors flex items-center justify-center"
                 >
                    <ChevronDown size={24} />
                 </button>
                 <div className="px-4 py-1.5 bg-black/30 backdrop-blur-md rounded-full border border-white/10">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Deal Memo</span>
                 </div>
                 <div className="w-10"></div> 
             </div>

             <div className="flex-1 overflow-y-auto no-scrollbar relative">
                 {/* Hero Section */}
                 <div className="relative h-[45vh] w-full shrink-0">
                    <img src={activeCard.imageUrl} className="w-full h-full object-cover" alt="" />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-white"></div>
                    
                    <div className="absolute bottom-0 left-0 w-full p-8 pb-10">
                        <div className="flex items-center space-x-2 mb-4 animate-in slide-in-from-bottom-2 fade-in duration-500 delay-100">
                           <div className="bg-black text-white px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest border border-black">{activeCard.industry}</div>
                           <div className="bg-white text-black px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest border border-gray-200">{activeCard.fundingStage}</div>
                        </div>
                        <h1 className="text-5xl font-black text-gray-900 leading-none mb-3 tracking-tighter animate-in slide-in-from-bottom-2 fade-in duration-500 delay-200">{activeCard.name}</h1>
                        <p className="text-lg text-gray-600 font-medium leading-relaxed max-w-md animate-in slide-in-from-bottom-2 fade-in duration-500 delay-300">{activeCard.oneLiner}</p>
                    </div>
                 </div>
                 
                 {/* Content */}
                 <div className="px-8 pb-40 space-y-12 bg-white relative">
                    
                    {/* Key Metrics */}
                    <div className="grid grid-cols-3 gap-4 border-b border-gray-100 pb-8 animate-in slide-in-from-bottom-4 fade-in duration-500 delay-300">
                       <div className="text-center">
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Ask</p>
                          <p className="text-2xl font-black text-gray-900 tracking-tight">${(activeCard.askAmount / 1000000).toFixed(1)}M</p>
                       </div>
                       <div className="text-center border-l border-r border-gray-100 px-4">
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Growth</p>
                          <p className="text-2xl font-black text-emerald-600 tracking-tight">+{activeCard.metrics.growth}%</p>
                       </div>
                       <div className="text-center">
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Valuation</p>
                          <p className="text-2xl font-black text-gray-900 tracking-tight">$12M</p>
                       </div>
                    </div>

                    {/* Executive Summary */}
                    <section className="animate-in slide-in-from-bottom-4 fade-in duration-500 delay-400">
                       <h3 className="text-xs font-bold uppercase tracking-widest text-gray-900 mb-4 flex items-center bg-gray-50 w-fit px-3 py-1 rounded-full border border-gray-100">
                          <FileText size={12} className="mr-2" /> Vision & Product
                       </h3>
                       <p className="text-gray-600 text-[15px] leading-loose font-medium">
                          {activeCard.description}
                       </p>
                    </section>

                    {/* Team */}
                    <section className="animate-in slide-in-from-bottom-4 fade-in duration-500 delay-500">
                       <h3 className="text-xs font-bold uppercase tracking-widest text-gray-900 mb-6 flex items-center bg-gray-50 w-fit px-3 py-1 rounded-full border border-gray-100">
                          <Users size={12} className="mr-2" /> Leadership
                       </h3>
                       <div className="flex space-x-5 overflow-x-auto no-scrollbar pb-4 -mx-8 px-8">
                          {(activeCard.team || [{ name: activeCard.founder.name, role: activeCard.founder.role, avatarUrl: activeCard.founder.avatarUrl }]).map((m, i) => (
                             <div key={i} className="flex-shrink-0 w-36 bg-white border border-gray-100 p-5 rounded-[24px] flex flex-col items-center text-center shadow-sm hover:shadow-md transition-all">
                                <div className="relative mb-3">
                                   <img src={m.avatarUrl} className="w-16 h-16 rounded-2xl object-cover bg-gray-50 shadow-sm" alt="" />
                                   <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                                      <CheckCircle2 size={14} className="text-blue-500 fill-white" />
                                   </div>
                                </div>
                                <p className="font-bold text-sm text-gray-900 truncate w-full">{m.name}</p>
                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wide mt-1 truncate w-full">{m.role}</p>
                             </div>
                          ))}
                       </div>
                    </section>

                    {/* Funding History */}
                    <section className="animate-in slide-in-from-bottom-4 fade-in duration-500 delay-600">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-900 mb-6 flex items-center bg-gray-50 w-fit px-3 py-1 rounded-full border border-gray-100">
                          <Calendar size={12} className="mr-2" /> Traction & History
                       </h3>
                       <div className="bg-gray-50 rounded-[24px] p-6 border border-gray-100">
                           <div className="relative pl-4 border-l-2 border-gray-200 space-y-8">
                              {activeCard.fundingHistory?.map((round, i) => (
                                 <div key={i} className="relative">
                                    <div className="absolute -left-[23px] top-1 w-4 h-4 rounded-full bg-white border-[3px] border-gray-300"></div>
                                    <div className="flex justify-between items-baseline mb-1">
                                       <span className="font-bold text-sm text-gray-900">{round.round}</span>
                                       <span className="font-mono text-xs text-gray-500 font-medium">{round.date}</span>
                                    </div>
                                    <div className="flex justify-between items-baseline">
                                       <span className="text-xs text-gray-500 font-bold uppercase tracking-wide">{round.investor}</span>
                                       <span className="font-bold text-sm text-gray-900">{round.amount}</span>
                                    </div>
                                 </div>
                              ))}
                              {/* Current Status */}
                              <div className="relative">
                                    <div className="absolute -left-[23px] top-1 w-4 h-4 rounded-full bg-black border-[3px] border-black shadow-[0_0_0_4px_rgba(0,0,0,0.1)]"></div>
                                    <span className="inline-block px-2 py-0.5 bg-black text-white text-[10px] font-bold uppercase tracking-wider rounded-md mb-2">Current</span>
                                    <div className="flex justify-between items-end">
                                       <div>
                                          <p className="font-bold text-lg text-gray-900">{activeCard.fundingStage}</p>
                                          <p className="text-xs text-gray-500 font-medium">Open for commitment</p>
                                       </div>
                                       <p className="font-black text-xl text-gray-900">${(activeCard.askAmount/1000000).toFixed(1)}M</p>
                                    </div>
                              </div>
                           </div>
                       </div>
                    </section>

                    <div className="h-10"></div>
                 </div>

                 {/* Sticky Bottom Action */}
                 <div className="fixed bottom-0 left-0 w-full p-6 pb-8 bg-gradient-to-t from-white via-white to-transparent z-30 safe-area-bottom">
                     <button 
                        onClick={() => { setCurrentInfoOpen(false); confirmSwipe('right'); }}
                        className="w-full py-4 bg-black text-white rounded-full font-bold text-lg shadow-2xl shadow-black/30 flex items-center justify-center hover:scale-[1.02] active:scale-[0.98] transition-all group"
                     >
                        <span className="mr-2">Connect with Founder</span>
                        <ArrowUpRight size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                     </button>
                 </div>
             </div>
         </div>
      )}

      {/* === MATCHED OVERLAY === */}
      {matchedStartup && (
        <div className="absolute inset-0 z-[60] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 animate-in fade-in duration-500">
           <h2 className="text-[5rem] font-black text-white italic tracking-tighter mb-4 animate-in zoom-in duration-500 drop-shadow-[0_0_15px_rgba(255,255,255,0.5)] leading-none">
             MATCH
           </h2>
           <p className="text-white/60 mb-12 font-medium text-center text-lg max-w-xs">
             You've connected with <br/><span className="text-white font-bold">{matchedStartup.name}</span>
           </p>
           
           <div className="flex items-center justify-center space-x-6 mb-16 relative">
              {/* Connector Line */}
              <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent top-1/2 -translate-y-1/2 blur-[1px]"></div>
              
              <div className="w-24 h-24 rounded-full border-4 border-black bg-gray-900 overflow-hidden shadow-2xl relative z-10 hover:scale-110 transition-transform duration-500 ring-2 ring-white/20">
                 <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                    <Briefcase size={32} className="text-white/50" />
                 </div>
              </div>
              
              <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-black relative z-20 shadow-[0_0_30px_rgba(255,255,255,0.4)] animate-pulse">
                 <Heart fill="black" size={24} />
              </div>
              
              <div className="w-24 h-24 rounded-full border-4 border-white bg-white overflow-hidden shadow-2xl relative z-10 hover:scale-110 transition-transform duration-500 ring-4 ring-white/10">
                 <img src={matchedStartup.founder.avatarUrl} className="w-full h-full object-cover" alt="" />
              </div>
           </div>

           <div className="w-full max-w-xs space-y-4">
              <button 
                 onClick={handleSendMessage}
                 className="w-full py-4 bg-white text-black font-bold rounded-full text-lg hover:scale-105 active:scale-95 transition-all shadow-[0_0_40px_rgba(255,255,255,0.2)] flex items-center justify-center"
              >
                 <MessageSquare size={20} className="mr-2" /> Send Message
              </button>
              <button 
                 onClick={() => setMatchedStartup(null)}
                 className="w-full py-4 bg-white/10 text-white/60 font-bold text-sm hover:bg-white/20 hover:text-white transition-colors rounded-full backdrop-blur-md"
              >
                 Keep Browsing
              </button>
           </div>
        </div>
      )}

    </div>
  );
};