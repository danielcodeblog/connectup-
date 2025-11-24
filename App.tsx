import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Users, MessageSquare, Settings, LogOut, ChevronRight, 
  Shield, Bell, Globe, ChevronLeft, User, ScanFace, KeyRound, 
  MapPin, Mail, Save, CheckCircle2, Volume2
} from 'lucide-react';
import { UserRole, AppState, Startup } from './types';
import { FounderDashboard } from './components/FounderDashboard';
import { SwipeDeck } from './components/SwipeDeck';
import { ChatInterface } from './components/ChatInterface';
import { SplashScreen } from './components/SplashScreen';
import { Onboarding } from './components/Onboarding';
import { AuthScreen } from './components/AuthScreen';
import { Button } from './components/Button';
import { StorageService } from './services/storageService';

// Elegant Navigation Item
const NavItem = ({ 
  icon: Icon, 
  active, 
  onClick 
}: { 
  icon: React.ElementType, 
  active: boolean, 
  onClick: () => void 
}) => (
  <button
    onClick={onClick}
    className="group flex flex-col items-center justify-center w-full py-1 relative"
  >
    <div className={`p-2.5 rounded-full transition-all duration-300 ${
      active 
        ? 'bg-black text-white shadow-lg shadow-black/20 translate-y-[-4px]' 
        : 'text-gray-400 group-hover:text-gray-600 group-hover:bg-gray-50'
    }`}>
      <Icon size={22} strokeWidth={active ? 2.5 : 2} />
    </div>
    {active && (
      <span className="absolute -bottom-2 w-1 h-1 bg-black rounded-full animate-in fade-in zoom-in duration-300"></span>
    )}
  </button>
);

// Refined Settings Layout
const SettingsLayout = ({ title, onBack, children }: { title: string, onBack?: () => void, children?: React.ReactNode }) => (
  <div className="h-full bg-gray-50/50 flex flex-col animate-in slide-in-from-right duration-500 overflow-y-auto pb-32 safe-area-top">
     <div className="px-6 py-4 sticky top-0 z-20 flex items-center bg-white/80 backdrop-blur-xl border-b border-gray-100/50 supports-[backdrop-filter]:bg-white/60">
        {onBack && (
          <button onClick={onBack} className="mr-4 p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors text-gray-800">
            <ChevronLeft size={24} />
          </button>
        )}
        <h2 className="text-xl font-bold tracking-tight text-gray-900">{title}</h2>
     </div>
     <div className="p-6 space-y-6 max-w-2xl mx-auto w-full">
        {children}
     </div>
  </div>
);

const App = () => {
  const [appState, setAppState] = useState<AppState>('SPLASH');
  const [role, setRole] = useState<UserRole>(UserRole.INVESTOR);
  const [currentView, setCurrentView] = useState<string>('home'); // 'home' | 'messages' | 'settings'
  const [activeStartupIdForChat, setActiveStartupIdForChat] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Settings State
  const [settingsPath, setSettingsPath] = useState<'root' | 'profile' | 'security' | 'password' | 'chat-prefs'>('root');
  const [faceIdEnabled, setFaceIdEnabled] = useState(false);
  const [chatSounds, setChatSounds] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);
  
  const [userProfile, setUserProfile] = useState({
    name: 'Alex Founder',
    title: 'CEO @ TechStart AI',
    email: 'alex@techstart.ai',
    location: 'San Francisco, CA'
  });
  const [isSaving, setIsSaving] = useState(false);

  // Initialize Storage
  useEffect(() => {
    StorageService.init();
  }, []);

  // Handle flow transitions
  const handleSplashFinish = () => {
    const hasOnboarded = localStorage.getItem('hasOnboarded');
    setAppState(hasOnboarded ? 'AUTH' : 'ONBOARDING');
  };

  const handleOnboardingFinish = () => {
    localStorage.setItem('hasOnboarded', 'true');
    setAppState('AUTH');
  };

  const handleAuthComplete = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setAppState('MAIN_APP');
    setCurrentView('home');
  };

  const handleLogout = () => {
    setAppState('AUTH');
    setSettingsPath('root');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setSettingsPath('root');
    }, 1000);
  };

  // Match Handling
  const handleMatch = (startup: Startup) => {
    setActiveStartupIdForChat(startup.id);
    setCurrentView('messages');
  };

  const handleNavClick = (view: string) => {
    setCurrentView(view);
    if (view !== 'messages') {
      setActiveStartupIdForChat(null); // Reset chat selection if navigating away
      setIsChatOpen(false);
    }
  };

  // Render the Main App Content (Post-Auth)
  const renderMainContent = () => {
    if (currentView === 'messages') {
      return (
        <ChatInterface 
          role={role} 
          activeStartupId={activeStartupIdForChat} 
          soundEnabled={chatSounds}
          readReceiptsEnabled={readReceipts}
          onChatStateChange={setIsChatOpen}
        />
      );
    }
    
    if (currentView === 'settings') {
      
      // 4. Chat Preferences View
      if (settingsPath === 'chat-prefs') {
        return (
          <SettingsLayout title="Chat Settings" onBack={() => setSettingsPath('root')}>
             
             {/* Notifications */}
             <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-50 flex items-center justify-between">
                   <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-green-50 text-green-600 flex items-center justify-center mr-4">
                         <Volume2 size={20} />
                      </div>
                      <span className="font-semibold text-sm">In-App Sounds</span>
                   </div>
                   <button 
                     onClick={() => setChatSounds(!chatSounds)}
                     className={`w-12 h-7 rounded-full transition-colors relative ${chatSounds ? 'bg-black' : 'bg-gray-200'}`}
                   >
                     <div className={`w-5 h-5 bg-white rounded-full absolute top-1 shadow-sm transition-transform ${chatSounds ? 'left-6' : 'left-1'}`}></div>
                   </button>
                </div>
                <div className="p-5 flex items-center justify-between">
                   <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mr-4">
                         <CheckCircle2 size={20} />
                      </div>
                      <span className="font-semibold text-sm">Read Receipts</span>
                   </div>
                   <button 
                     onClick={() => setReadReceipts(!readReceipts)}
                     className={`w-12 h-7 rounded-full transition-colors relative ${readReceipts ? 'bg-black' : 'bg-gray-200'}`}
                   >
                     <div className={`w-5 h-5 bg-white rounded-full absolute top-1 shadow-sm transition-transform ${readReceipts ? 'left-6' : 'left-1'}`}></div>
                   </button>
                </div>
             </div>
          </SettingsLayout>
        );
      }

      // 1. Profile Editing View
      if (settingsPath === 'profile') {
        return (
          <SettingsLayout title="Edit Profile" onBack={() => setSettingsPath('root')}>
             <div className="flex flex-col items-center mb-8">
                <div className="w-28 h-28 rounded-full bg-gray-100 p-1 mb-3 relative group cursor-pointer">
                   <img src="https://picsum.photos/200/200" className="w-full h-full object-cover rounded-full shadow-sm" alt="Profile" />
                   <div className="absolute inset-0 bg-black/10 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <User size={24} className="text-white drop-shadow-md" />
                   </div>
                </div>
                <button className="text-sm font-bold text-black hover:text-gray-600 transition-colors">Change Photo</button>
             </div>

             <form onSubmit={handleSaveProfile} className="space-y-5">
                {[
                  { label: "Full Name", icon: User, val: userProfile.name, set: (v: string) => setUserProfile({...userProfile, name: v}) },
                  { label: "Job Title", icon: Shield, val: userProfile.title, set: (v: string) => setUserProfile({...userProfile, title: v}) },
                  { label: "Location", icon: MapPin, val: userProfile.location, set: (v: string) => setUserProfile({...userProfile, location: v}) }
                ].map((field, i) => (
                  <div key={i} className="space-y-1.5">
                     <label className="text-xs font-bold uppercase text-gray-400 ml-1 tracking-wider">{field.label}</label>
                     <div className="flex items-center bg-white border border-gray-200 rounded-2xl px-4 py-3 focus-within:border-black focus-within:ring-1 focus-within:ring-black/5 transition-all shadow-sm">
                        <field.icon size={18} className="text-gray-400 mr-3" />
                        <input 
                          type="text" 
                          value={field.val}
                          onChange={e => field.set(e.target.value)}
                          className="flex-1 bg-transparent border-none outline-none text-sm font-medium text-gray-900 placeholder-gray-400"
                        />
                     </div>
                  </div>
                ))}

                <div className="space-y-1.5">
                   <label className="text-xs font-bold uppercase text-gray-400 ml-1 tracking-wider">Email</label>
                   <div className="flex items-center bg-gray-50 border border-transparent rounded-2xl px-4 py-3">
                      <Mail size={18} className="text-gray-400 mr-3" />
                      <input 
                        type="text" 
                        value={userProfile.email}
                        disabled
                        className="flex-1 bg-transparent border-none outline-none text-sm font-medium text-gray-500"
                      />
                   </div>
                </div>

                <div className="pt-6">
                   <Button fullWidth size="lg" disabled={isSaving}>
                      {isSaving ? 'Saving Changes...' : 'Save Profile'}
                   </Button>
                </div>
             </form>
          </SettingsLayout>
        );
      }

      // 2. Security Hub View
      if (settingsPath === 'security') {
        return (
          <SettingsLayout title="Security" onBack={() => setSettingsPath('root')}>
             
             {/* Face ID */}
             <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                   <div className="flex items-center">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mr-4">
                         <ScanFace size={24} />
                      </div>
                      <div>
                         <h3 className="font-bold text-gray-900">Face ID</h3>
                         <p className="text-xs text-gray-500 mt-0.5">Biometric authentication</p>
                      </div>
                   </div>
                   <button 
                     onClick={() => setFaceIdEnabled(!faceIdEnabled)}
                     className={`w-14 h-8 rounded-full transition-colors duration-300 ease-out relative ${faceIdEnabled ? 'bg-black' : 'bg-gray-200'}`}
                   >
                     <div className={`w-6 h-6 bg-white rounded-full absolute top-1 transition-transform duration-300 shadow-md ${faceIdEnabled ? 'left-7' : 'left-1'}`}></div>
                   </button>
                </div>
                {faceIdEnabled && (
                  <div className="mt-4 pt-4 border-t border-gray-50 flex items-center text-xs text-green-600 font-bold animate-in fade-in">
                    <CheckCircle2 size={14} className="mr-1.5" />
                    Active and monitoring
                  </div>
                )}
             </div>

             {/* Password */}
             <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <button 
                  onClick={() => setSettingsPath('password')}
                  className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors group"
                >
                   <div className="flex items-center">
                      <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mr-4">
                         <KeyRound size={24} />
                      </div>
                      <div className="text-left">
                         <h3 className="font-bold text-gray-900">Password</h3>
                         <p className="text-xs text-gray-500 mt-0.5">Last changed 3 months ago</p>
                      </div>
                   </div>
                   <ChevronRight size={20} className="text-gray-300 group-hover:text-black transition-colors" />
                </button>
             </div>
          </SettingsLayout>
        );
      }

      // 3. Password Change View
      if (settingsPath === 'password') {
        return (
          <SettingsLayout title="Update Password" onBack={() => setSettingsPath('security')}>
             <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="p-4 bg-orange-50/50 text-orange-800 rounded-2xl text-xs font-medium border border-orange-100 flex items-start">
                   <div className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-1.5 mr-2 shrink-0"></div>
                   Ensure your password is at least 8 characters and includes numbers and symbols.
                </div>

                <div className="space-y-4">
                   {['Current Password', 'New Password', 'Confirm New Password'].map((label, i) => (
                      <div key={i} className="space-y-1.5">
                         <label className="text-xs font-bold uppercase text-gray-400 ml-1 tracking-wider">{label}</label>
                         <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 focus-within:border-black focus-within:ring-1 focus-within:ring-black/5 transition-all shadow-sm">
                            <input type="password" placeholder="••••••••" className="w-full bg-transparent border-none outline-none text-sm font-medium" />
                         </div>
                      </div>
                   ))}
                </div>

                <div className="pt-6">
                   <Button fullWidth size="lg" disabled={isSaving}>
                      {isSaving ? 'Updating...' : 'Update Password'}
                   </Button>
                </div>
             </form>
          </SettingsLayout>
        );
      }

      // 0. Root Settings View
      return (
        <SettingsLayout title="Settings">
           
           {/* Account Section */}
           <section>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 px-1">Account</h3>
              <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
                 <button 
                    onClick={() => setSettingsPath('profile')}
                    className="w-full flex items-center justify-between p-5 border-b border-gray-50 hover:bg-gray-50 transition-colors group"
                 >
                    <div className="flex items-center">
                       <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mr-4">
                          <User size={18} />
                       </div>
                       <span className="font-semibold text-sm text-gray-900">Personal Info</span>
                    </div>
                    <ChevronRight size={18} className="text-gray-300 group-hover:text-black transition-colors" />
                 </button>
                 <button 
                    onClick={() => setSettingsPath('security')}
                    className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors group"
                 >
                    <div className="flex items-center">
                       <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center mr-4">
                          <Shield size={18} />
                       </div>
                       <span className="font-semibold text-sm text-gray-900">Security</span>
                    </div>
                    <div className="flex items-center">
                       {faceIdEnabled && <ScanFace size={16} className="text-green-500 mr-3 opacity-80" />}
                       <ChevronRight size={18} className="text-gray-300 group-hover:text-black transition-colors" />
                    </div>
                 </button>
              </div>
           </section>

           {/* Preferences */}
           <section>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 px-1">Preferences</h3>
              <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
                 <button 
                    onClick={() => setSettingsPath('chat-prefs')}
                    className="w-full flex items-center justify-between p-5 border-b border-gray-50 hover:bg-gray-50 transition-colors group"
                 >
                    <div className="flex items-center">
                       <div className="w-10 h-10 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center mr-4">
                          <MessageSquare size={18} />
                       </div>
                       <span className="font-semibold text-sm text-gray-900">Chat Settings</span>
                    </div>
                    <ChevronRight size={18} className="text-gray-300 group-hover:text-black transition-colors" />
                 </button>
                 <button className="w-full flex items-center justify-between p-5 border-b border-gray-50 hover:bg-gray-50 transition-colors group">
                    <div className="flex items-center">
                       <div className="w-10 h-10 rounded-full bg-yellow-50 text-yellow-600 flex items-center justify-center mr-4">
                          <Bell size={18} />
                       </div>
                       <span className="font-semibold text-sm text-gray-900">Notifications</span>
                    </div>
                    <div className="w-10 h-6 bg-black rounded-full relative">
                       <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                    </div>
                 </button>
                 <button className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors group">
                    <div className="flex items-center">
                       <div className="w-10 h-10 rounded-full bg-green-50 text-green-600 flex items-center justify-center mr-4">
                          <Globe size={18} />
                       </div>
                       <span className="font-semibold text-sm text-gray-900">Language</span>
                    </div>
                    <span className="text-xs font-bold text-gray-400 mr-2 bg-gray-50 px-2 py-1 rounded-md">English</span>
                 </button>
              </div>
           </section>

           <Button 
              variant="danger" 
              fullWidth 
              size="lg"
              onClick={handleLogout}
              className="mt-4"
              icon={LogOut}
           >
              Sign Out
           </Button>
           
           <p className="text-center text-[10px] text-gray-300 font-mono pt-2">v2.5.0 • Build 192</p>
        </SettingsLayout>
      );
    }

    // Home View based on role
    return role === UserRole.INVESTOR ? <SwipeDeck onMatch={handleMatch} /> : <FounderDashboard />;
  };

  // State Machine Rendering
  if (appState === 'SPLASH') return <SplashScreen onFinish={handleSplashFinish} />;
  if (appState === 'ONBOARDING') return <Onboarding onFinish={handleOnboardingFinish} />;
  if (appState === 'AUTH') return <AuthScreen onComplete={handleAuthComplete} />;

  // MAIN_APP State
  return (
    <div className="flex flex-col h-screen bg-gray-50 text-black overflow-hidden relative font-sans selection:bg-black/10">
      
      {/* Main Content Area - Header removed to prevent overlap */}
      <main className="flex-1 overflow-hidden pt-0 pb-0 bg-gray-50">
        {renderMainContent()}
      </main>

      {/* Floating Bottom Navigation Bar */}
      <nav className={`fixed bottom-6 left-4 right-4 h-[72px] bg-white/90 backdrop-blur-xl border border-gray-200/50 rounded-[32px] flex items-center justify-around z-50 shadow-[0_8px_30px_rgba(0,0,0,0.06)] px-2 safe-area-bottom supports-[backdrop-filter]:bg-white/70 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${isChatOpen ? 'translate-y-[200%]' : 'translate-y-0'}`}>
        <NavItem 
          icon={role === UserRole.INVESTOR ? Users : LayoutDashboard} 
          active={currentView === 'home'} 
          onClick={() => handleNavClick('home')} 
        />
        <NavItem 
          icon={MessageSquare} 
          active={currentView === 'messages'} 
          onClick={() => handleNavClick('messages')} 
        />
        <NavItem 
          icon={Settings} 
          active={currentView === 'settings'} 
          onClick={() => handleNavClick('settings')} 
        />
      </nav>
    </div>
  );
};

export default App;