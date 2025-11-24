import React, { useEffect, useState } from 'react';

export const SplashScreen = ({ onFinish }: { onFinish: () => void }) => {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    // Sequence:
    // 0s - 2.2s: Cube enters with hyper-spin and snaps to grid.
    // 2.2s - 2.5s: Hold/Float.
    // 2.5s: Trigger exit animation.
    // 3.0s: Callback to parent.
    
    const exitTimer = setTimeout(() => {
      setExiting(true);
    }, 2500);

    const finishTimer = setTimeout(() => {
      onFinish();
    }, 3000);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <div className={`fixed inset-0 bg-white z-50 flex flex-col items-center justify-center overflow-hidden transition-all duration-500 ${exiting ? 'opacity-0 scale-110 pointer-events-none' : 'opacity-100'}`}>
      <style>{`
        .scene {
          width: 140px;
          height: 140px;
          perspective: 1200px;
          position: relative;
        }
        
        .cube-wrapper {
          width: 100%;
          height: 100%;
          position: relative;
          transform-style: preserve-3d;
          animation: float-cube 6s ease-in-out infinite; /* Slower, ethereal float */
          animation-delay: 2.1s; /* Start floating just as it snaps */
        }

        .cube {
          width: 100%;
          height: 100%;
          position: relative;
          transform-style: preserve-3d;
          animation: hyper-spin-snap 2.2s cubic-bezier(0.1, 0.8, 0.2, 1) forwards;
        }
        
        .cube-face {
          position: absolute;
          width: 140px;
          height: 140px;
          border: 4px solid black;
          display: flex;
          align-items: center;
          justify-content: center;
          backface-visibility: hidden;
          background: white;
        }

        /* Face Styling & positioning (140px width -> 70px translateZ) */
        .face-front  { transform: rotateY(0deg) translateZ(70px); background: black; border-color: black; }
        .face-back   { transform: rotateY(180deg) translateZ(70px); }
        .face-right  { transform: rotateY(90deg) translateZ(70px); }
        .face-left   { transform: rotateY(-90deg) translateZ(70px); }
        .face-top    { transform: rotateX(90deg) translateZ(70px); }
        .face-bottom { transform: rotateX(-90deg) translateZ(70px); }

        /* Inverse colors & Glow for the front face content */
        .face-front .logo-svg { 
          stroke: white; 
          filter: drop-shadow(0 0 10px rgba(255, 255, 255, 0.6));
        }
        
        /* Subtle glow for black logos */
        .cube-face:not(.face-front) .logo-svg { 
          stroke: black; 
          filter: drop-shadow(0 0 2px rgba(0, 0, 0, 0.1));
        }

        @keyframes hyper-spin-snap {
          0% {
            /* Increased rotations for higher velocity feel */
            transform: scale(0.2) rotateX(720deg) rotateY(-720deg) rotateZ(180deg);
            opacity: 0;
          }
          30% {
            opacity: 1;
          }
          60% {
             transform: scale(1.1) rotateX(10deg) rotateY(-20deg) rotateZ(5deg);
          }
          80% {
             transform: scale(0.95) rotateX(-5deg) rotateY(5deg) rotateZ(-2deg);
          }
          100% {
            transform: scale(1) rotateX(0deg) rotateY(0deg) rotateZ(0deg);
          }
        }

        @keyframes float-cube {
          0%, 100% { transform: translateY(0px) rotateX(0deg); }
          50% { transform: translateY(-12px) rotateX(2deg); }
        }

        .shadow {
          position: absolute;
          bottom: -50px;
          left: 50%;
          transform: translateX(-50%);
          width: 100px;
          height: 20px;
          background: radial-gradient(ellipse at center, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0) 70%);
          animation: shadow-scale 2.2s cubic-bezier(0.1, 0.8, 0.2, 1) forwards;
          opacity: 0;
        }

        @keyframes shadow-scale {
          0% { transform: translateX(-50%) scale(0); opacity: 0; }
          60% { transform: translateX(-50%) scale(1.3); opacity: 0.2; }
          100% { transform: translateX(-50%) scale(1); opacity: 0.3; }
        }

        .text-reveal {
          animation: slide-up-fade 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          animation-delay: 1.6s;
          opacity: 0;
          transform: translateY(20px);
        }

        @keyframes slide-up-fade {
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* 3D Scene */}
      <div className="scene mb-12">
        <div className="cube-wrapper">
          <div className="cube">
            {['face-front', 'face-back', 'face-right', 'face-left', 'face-top', 'face-bottom'].map((faceClass) => (
              <div key={faceClass} className={`cube-face ${faceClass}`}>
                {/* Custom Hexagon Arrow Logo */}
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="logo-svg w-20 h-20">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                  <polyline points="12 16 12 8"></polyline>
                  <polyline points="9 11 12 8 15 11"></polyline>
                </svg>
              </div>
            ))}
          </div>
        </div>
        <div className="shadow"></div>
      </div>

      {/* Branding Text */}
      <div className="text-center text-reveal">
        <h1 className="text-4xl font-bold tracking-tighter italic relative inline-block">
          CONNECT<span className="text-transparent bg-clip-text bg-gradient-to-br from-gray-400 to-black">UP</span>
        </h1>
        <div className="h-1 w-12 bg-black mx-auto mt-4 rounded-full"></div>
      </div>
    </div>
  );
};
