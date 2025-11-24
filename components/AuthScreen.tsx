import React, { useState } from 'react';
import { Mail, Lock, Briefcase, User, ArrowRight, ChevronLeft, CheckCircle, ScanFace, XCircle, AlertCircle } from 'lucide-react';
import { Button } from './Button';
import { UserRole } from '../types';

interface AuthScreenProps {
  onComplete: (role: UserRole) => void;
}

type AuthView = 'welcome' | 'login' | 'signup' | 'forgotPassword';

// Reusable Logo Component for the 3D Cube faces
const LogoSVG = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
    <polyline points="12 16 12 8"></polyline>
    <polyline points="9 11 12 8 15 11"></polyline>
  </svg>
);

export const AuthScreen: React.FC<AuthScreenProps> = ({ onComplete }) => {
  const [view, setView] = useState<AuthView>('welcome');
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [isAnimating, setIsAnimating] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.INVESTOR);
  const [isLoading, setIsLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [isBiometricScanning, setIsBiometricScanning] = useState(false);
  const [biometricError, setBiometricError] = useState(false);
  const [showBiometricAlert, setShowBiometricAlert] = useState(false);
  const [loginMessage, setLoginMessage] = useState<string | null>(null);

  // Haptic Helper
  const triggerHaptic = (pattern: number | number[]) => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  };

  const navigateTo = (newView: AuthView) => {
    if (isAnimating) return;
    setLoginMessage(null);
    const hierarchy: Record<AuthView, number> = {
      welcome: 0,
      login: 1,
      signup: 1,
      forgotPassword: 2
    };
    
    const newDirection = hierarchy[newView] < hierarchy[view] ? 'backward' : 'forward';
    setDirection(newDirection);
    setIsAnimating(true);
    triggerHaptic(10);
    setView(newView);
    setTimeout(() => { setIsAnimating(false); }, 400); 
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic(20);
    setIsLoading(true);
    setLoginMessage(null);
    setTimeout(() => {
      setIsLoading(false);
      triggerHaptic([50, 30, 50]);
      onComplete(UserRole.INVESTOR); 
    }, 1000);
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic(20);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      triggerHaptic([50, 30, 50]);
      onComplete(selectedRole);
    }, 1000);
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic(20);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      triggerHaptic([50, 30, 50]);
      setResetSent(true);
    }, 1500);
  };

  const handleRoleSelect = (role: UserRole) => {
    triggerHaptic(15);
    setSelectedRole(role);
  };

  const handleBiometricLogin = () => {
    triggerHaptic(20);
    setIsBiometricScanning(true);
    setBiometricError(false);
    setShowBiometricAlert(false);
    setLoginMessage(null);
    setTimeout(() => {
      const mockSuccess = Math.random() > 0.3;
      if (mockSuccess) {
        triggerHaptic([10, 50]); 
        setIsBiometricScanning(false);
        onComplete(UserRole.INVESTOR);
      } else {
        setBiometricError(true);
        triggerHaptic([50, 50, 50, 50]); 
        setTimeout(() => {
            setIsBiometricScanning(false);
            setShowBiometricAlert(true);
        }, 1000);
      }
    }, 2000);
  };

  const handleDismissBiometricAlert = () => {
      setShowBiometricAlert(false);
      setBiometricError(false);
      setLoginMessage("Biometric authentication failed. Please use password.");
  };

  // Styles for transitions
  const getTransitionClass = () => {
    if (direction === 'forward') return 'animate-slide-in-right';
    return 'animate-slide-in-left';
  };

  const renderBiometricOverlay = () => {
    if (!isBiometricScanning) return null;
    return (
      <div className="absolute inset-0 z-50 bg-white/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
        <div className="bg-white p-10 rounded-[40px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-gray-100 flex flex-col items-center w-full max-w-[320px] relative overflow-hidden transition-all duration-300">
          <div className="relative mb-8 mt-2">
            {!biometricError ? (
              <>
                <div className="absolute inset-0 bg-black/5 rounded-full animate-ping opacity-50"></div>
                <div className="relative z-10 p-5 bg-white rounded-full border border-gray-100 shadow-sm">
                  <ScanFace size={56} className="text-black" strokeWidth={1} />
                </div>
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-black/20 to-transparent blur-[1px] animate-[scan_2s_ease-in-out_infinite]"></div>
              </>
            ) : (
              <div className="relative z-10 p-5 bg-red-50 rounded-full border border-red-100 animate-in zoom-in duration-200">
                <XCircle size={56} className="text-red-500" strokeWidth={1} />
              </div>
            )}
          </div>
          <h3 className={`text-xl font-bold mb-2 tracking-tight ${biometricError ? 'text-red-600' : 'text-gray-900'}`}>
            {biometricError ? 'Not Recognized' : 'Face ID'}
          </h3>
          <p className="text-sm text-gray-400 text-center mb-8 font-medium">
            {biometricError ? 'Try again or use password.' : 'Hold your device steady.'}
          </p>
          <button 
            onClick={() => { setIsBiometricScanning(false); setBiometricError(false); }}
            className="text-xs font-bold text-gray-400 hover:text-black transition-colors uppercase tracking-widest"
          >
            Cancel
          </button>
          <style>{`@keyframes scan { 0% { transform: translateY(0); opacity: 0; } 50% { transform: translateY(100px); opacity: 1; } 100% { transform: translateY(0); opacity: 0; } }`}</style>
        </div>
      </div>
    );
  };

  const renderBiometricAlert = () => {
      if (!showBiometricAlert) return null;
      return (
        <div className="absolute inset-0 z-[60] flex items-center justify-center p-6 animate-in zoom-in duration-200">
            <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={handleDismissBiometricAlert}></div>
            <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-xs relative z-10 text-center">
                <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
                    <XCircle size={28} />
                </div>
                <h3 className="text-lg font-bold mb-2 text-gray-900">Authentication Failed</h3>
                <p className="text-gray-500 text-sm mb-6 leading-relaxed">Face ID was not recognized. Please enter your password to continue.</p>
                <Button fullWidth onClick={handleDismissBiometricAlert}>OK</Button>
            </div>
        </div>
      );
  };

  const renderWelcome = () => (
    <div className={`flex-1 flex flex-col h-full w-full absolute inset-0 p-8 bg-white overflow-y-auto ${view === 'welcome' ? 'z-10 ' + getTransitionClass() : 'hidden'}`}>
      <div className="flex-1 flex flex-col justify-center items-center text-center space-y-10">
        
        {/* Advanced 3D Interactive Logo Cube */}
        <div className="relative w-40 h-40 mb-4 group cursor-pointer perspective-container select-none">
          <style>{`
            .perspective-container { perspective: 1000px; }
            .logo-cube-wrapper { width: 100%; height: 100%; position: relative; transform-style: preserve-3d; animation: logo-float-breathe 6s ease-in-out infinite; }
            .logo-cube { width: 100%; height: 100%; position: relative; transform-style: preserve-3d; animation: logo-spin-complex 15s linear infinite; transition: transform 0.3s ease-out; }
            .logo-face { position: absolute; width: 100%; height: 100%; border: 1px solid rgba(0,0,0,0.1); background: white; display: flex; align-items: center; justify-content: center; backface-visibility: visible; opacity: 0.95; }
            .face-f { transform: rotateY(0deg) translateZ(80px); }
            .face-b { transform: rotateY(180deg) translateZ(80px); }
            .face-r { transform: rotateY(90deg) translateZ(80px); }
            .face-l { transform: rotateY(-90deg) translateZ(80px); }
            .face-t { transform: rotateX(90deg) translateZ(80px); }
            .face-bt { transform: rotateX(-90deg) translateZ(80px); }
            .face-f, .face-b { background: #000; border-color: #000; box-shadow: 0 10px 30px rgba(0,0,0,0.2); }
            .face-f svg, .face-b svg { color: white; filter: drop-shadow(0 0 5px rgba(255,255,255,0.5)); }
            .face-r, .face-l { background: #fff; border-color: #eee; }
            .face-r svg, .face-l svg { color: black; }
            .face-t, .face-bt { background: #fafafa; border-color: #eee; }
            @keyframes logo-spin-complex { 0% { transform: rotateX(-15deg) rotateY(0deg) rotateZ(5deg); } 50% { transform: rotateX(15deg) rotateY(180deg) rotateZ(-5deg); } 100% { transform: rotateX(-15deg) rotateY(360deg) rotateZ(5deg); } }
            @keyframes logo-float-breathe { 0%, 100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-12px) scale(1.05); } }
            .group:hover .logo-cube { animation-duration: 4s; }
            .logo-glow { animation: glow-pulse 3s infinite; }
            @keyframes glow-pulse { 0%, 100% { opacity: 0.8; } 50% { opacity: 1; filter: drop-shadow(0 0 8px rgba(255,255,255,0.8)); } }
          `}</style>

          <div className="logo-cube-wrapper">
             <div className="logo-cube">
                <div className="logo-face face-f"><LogoSVG className="w-20 h-20 logo-glow" /></div>
                <div className="logo-face face-b"><LogoSVG className="w-20 h-20 logo-glow" /></div>
                <div className="logo-face face-r"><LogoSVG className="w-20 h-20" /></div>
                <div className="logo-face face-l"><LogoSVG className="w-20 h-20" /></div>
                <div className="logo-face face-t"><div className="w-6 h-6 bg-black/10 rounded-full"></div></div>
                <div className="logo-face face-bt"><div className="w-6 h-6 bg-black/10 rounded-full"></div></div>
             </div>
          </div>
        </div>

        <div>
          <h1 className="text-4xl font-black italic tracking-tighter mb-2 text-gray-900">
            CONNECT<span className="text-gray-300">UP</span>
          </h1>
          <p className="text-gray-400 max-w-[200px] mx-auto text-sm font-medium">The high-velocity network for founders & investors.</p>
        </div>
      </div>

      <div className="space-y-4 mb-8">
        <Button 
          fullWidth 
          size="lg" 
          onClick={() => navigateTo('signup')}
        >
          Get Started
        </Button>
        <Button 
          fullWidth 
          size="lg" 
          variant="outline" 
          onClick={() => navigateTo('login')}
        >
          I have an account
        </Button>
      </div>
    </div>
  );

  const renderLogin = () => (
    <div className={`flex-1 flex flex-col h-full w-full absolute inset-0 p-8 bg-white overflow-y-auto ${view === 'login' ? 'z-10 ' + getTransitionClass() : 'hidden'}`}>
      <div className="mb-10 pt-4">
        <button 
          onClick={() => navigateTo('welcome')} 
          className="mb-6 p-2 -ml-2 text-gray-400 hover:text-black transition-all duration-200 hover:-translate-x-1"
        >
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-3xl font-bold mb-2 tracking-tight text-gray-900">Welcome Back.</h2>
        <p className="text-gray-500 font-medium">Enter your credentials to access your deal flow.</p>
      </div>

      <form onSubmit={handleLoginSubmit} className="flex-1 flex flex-col space-y-6">
        {loginMessage && (
          <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl text-xs font-bold flex items-center animate-in slide-in-from-top-2">
            <AlertCircle size={16} className="mr-2 flex-shrink-0" />
            {loginMessage}
          </div>
        )}

        <div className="space-y-5">
          <div className="relative group">
            <Mail className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={20} />
            <input 
              type="email" 
              placeholder="Email Address" 
              className="w-full h-14 pl-14 pr-4 bg-gray-50 border-2 border-transparent focus:border-gray-200 focus:bg-white transition-all outline-none font-medium placeholder-gray-400 text-gray-900 rounded-2xl"
              required 
            />
          </div>
          <div className="relative group">
            <Lock className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={20} />
            <input 
              type="password" 
              placeholder="Password" 
              className="w-full h-14 pl-14 pr-4 bg-gray-50 border-2 border-transparent focus:border-gray-200 focus:bg-white transition-all outline-none font-medium placeholder-gray-400 text-gray-900 rounded-2xl"
              required 
            />
          </div>
          <div className="text-right">
            <button 
              type="button" 
              onClick={() => { setResetSent(false); navigateTo('forgotPassword'); }}
              className="text-xs font-bold text-gray-400 hover:text-black transition-colors"
            >
              Forgot Password?
            </button>
          </div>
        </div>

        <div className="mt-auto space-y-4 pb-4">
          <Button fullWidth size="lg" type="submit" disabled={isLoading}>
            {isLoading ? 'Authenticating...' : 'Sign In'}
            {!isLoading && <ArrowRight className="ml-2" size={18} />}
          </Button>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-gray-100"></div>
            <span className="flex-shrink-0 mx-4 text-gray-300 text-[10px] font-bold uppercase tracking-widest">Or login with</span>
            <div className="flex-grow border-t border-gray-100"></div>
          </div>

          <button
            type="button"
            onClick={handleBiometricLogin}
            className="w-full h-14 bg-white border border-gray-200 flex items-center justify-center space-x-2 rounded-2xl hover:border-black/20 hover:bg-gray-50 transition-all duration-300 active:scale-[0.98] shadow-sm"
          >
            <ScanFace size={22} className="text-gray-400" />
            <span className="font-bold text-gray-600 text-sm">Face ID</span>
          </button>
        </div>
      </form>
    </div>
  );

  const renderForgotPassword = () => (
    <div className={`flex-1 flex flex-col h-full w-full absolute inset-0 p-8 bg-white overflow-y-auto ${view === 'forgotPassword' ? 'z-10 ' + getTransitionClass() : 'hidden'}`}>
      <div className="mb-10 pt-4">
        <button 
          onClick={() => navigateTo('login')} 
          className="mb-6 p-2 -ml-2 text-gray-400 hover:text-black transition-all duration-200 hover:-translate-x-1"
        >
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-3xl font-bold mb-2 tracking-tight text-gray-900">Reset Password.</h2>
        <p className="text-gray-500 font-medium">
          {resetSent ? "We've sent you instructions." : "Enter your email to receive reset instructions."}
        </p>
      </div>

      {resetSent ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 animate-in zoom-in duration-300">
          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center text-green-500 mb-2 border border-green-100">
            <CheckCircle size={48} />
          </div>
          <div>
            <h3 className="text-xl font-bold mb-2 text-gray-900">Check your inbox</h3>
            <p className="text-gray-500 text-sm max-w-xs mx-auto leading-relaxed">
              If an account exists with that email, we've sent a link to reset your password.
            </p>
          </div>
          <div className="mt-8 w-full">
             <Button fullWidth size="lg" onClick={() => navigateTo('login')}>Return to Login</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleForgotPasswordSubmit} className="flex-1 flex flex-col space-y-6">
          <div className="space-y-4">
            <div className="relative group">
              <Mail className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={20} />
              <input 
                type="email" 
                placeholder="Email Address" 
                className="w-full h-14 pl-14 pr-4 bg-gray-50 border-2 border-transparent focus:border-gray-200 focus:bg-white transition-all outline-none font-medium placeholder-gray-400 text-gray-900 rounded-2xl"
                required 
              />
            </div>
          </div>

          <div className="mt-auto pb-4">
            <Button fullWidth size="lg" type="submit" disabled={isLoading}>
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );

  const renderSignup = () => (
    <div className={`flex-1 flex flex-col h-full w-full absolute inset-0 p-8 bg-white overflow-y-auto ${view === 'signup' ? 'z-10 ' + getTransitionClass() : 'hidden'}`}>
      <div className="mb-8 pt-4">
        <button 
          onClick={() => navigateTo('welcome')} 
          className="mb-6 p-2 -ml-2 text-gray-400 hover:text-black transition-all duration-200 hover:-translate-x-1"
        >
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-3xl font-bold mb-2 tracking-tight text-gray-900">Create Account.</h2>
        <p className="text-gray-500 font-medium">Choose your role to customize your experience.</p>
      </div>

      <form onSubmit={handleSignupSubmit} className="flex-1 flex flex-col space-y-6">
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3 block">I am a</label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleRoleSelect(UserRole.FOUNDER)}
              className={`p-4 border flex flex-col items-center justify-center transition-all duration-300 rounded-2xl ${
                selectedRole === UserRole.FOUNDER 
                  ? 'border-transparent bg-black text-white shadow-xl shadow-black/20 scale-[1.02]' 
                  : 'border-gray-200 text-gray-400 bg-white hover:border-gray-300 hover:text-gray-600'
              }`}
            >
              <Briefcase className="mb-2" size={24} strokeWidth={selectedRole === UserRole.FOUNDER ? 2 : 1.5} />
              <span className="font-bold text-sm">Founder</span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleSelect(UserRole.INVESTOR)}
              className={`p-4 border flex flex-col items-center justify-center transition-all duration-300 rounded-2xl ${
                selectedRole === UserRole.INVESTOR
                  ? 'border-transparent bg-black text-white shadow-xl shadow-black/20 scale-[1.02]' 
                  : 'border-gray-200 text-gray-400 bg-white hover:border-gray-300 hover:text-gray-600'
              }`}
            >
              <User className="mb-2" size={24} strokeWidth={selectedRole === UserRole.INVESTOR ? 2 : 1.5} />
              <span className="font-bold text-sm">Investor</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="relative group">
            <Mail className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={20} />
            <input 
              type="email" 
              placeholder="Email Address" 
              className="w-full h-14 pl-14 pr-4 bg-gray-50 border-2 border-transparent focus:border-gray-200 focus:bg-white transition-all outline-none font-medium placeholder-gray-400 text-gray-900 rounded-2xl"
              required 
            />
          </div>
          <div className="relative group">
            <Lock className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={20} />
            <input 
              type="password" 
              placeholder="Create Password" 
              className="w-full h-14 pl-14 pr-4 bg-gray-50 border-2 border-transparent focus:border-gray-200 focus:bg-white transition-all outline-none font-medium placeholder-gray-400 text-gray-900 rounded-2xl"
              required 
            />
          </div>
        </div>

        <div className="mt-auto pb-4">
          <Button fullWidth size="lg" type="submit" disabled={isLoading}>
            {isLoading ? 'Creating Profile...' : 'Continue'}
            {!isLoading && <ArrowRight className="ml-2" size={18} />}
          </Button>
          <p className="text-center text-[10px] text-gray-400 mt-4 leading-tight">
             By joining, you agree to our Terms of Service.
           </p>
        </div>
      </form>
    </div>
  );

  return (
    <div className="h-full w-full relative bg-white safe-area-bottom overflow-hidden font-sans">
      <style>{`
        @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes slideInLeft { from { transform: translateX(-100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        .animate-slide-in-right { animation: slideInRight 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-slide-in-left { animation: slideInLeft 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
      {renderBiometricOverlay()}
      {renderBiometricAlert()}
      {renderWelcome()}
      {renderLogin()}
      {renderForgotPassword()}
      {renderSignup()}
    </div>
  );
};