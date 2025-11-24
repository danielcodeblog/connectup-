import React, { useState } from 'react';
import { ArrowRight, Zap, Users, TrendingUp } from 'lucide-react';
import { Button } from './Button';

const SLIDES = [
  {
    icon: Zap,
    title: "Swipe. Match. Fund.",
    description: "The fastest way to connect with the right people in the startup ecosystem."
  },
  {
    icon: TrendingUp,
    title: "Verified Metrics",
    description: "See the numbers that matter instantly. MRR, Growth, and Burn Rate upfront."
  },
  {
    icon: Users,
    title: "Direct Access",
    description: "Skip the warm intros. Chat directly with founders and investors who are ready to move."
  }
];

export const Onboarding = ({ onFinish }: { onFinish: () => void }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleNext = () => {
    if (currentSlide < SLIDES.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      onFinish();
    }
  };

  return (
    <div className="h-full flex flex-col bg-white text-black p-6 safe-area-bottom animate-in fade-in duration-500">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div className="w-full relative h-80 flex items-center justify-center">
          {SLIDES.map((slide, index) => {
            const Icon = slide.icon;
            const isActive = index === currentSlide;
            
            // Calculate transform logic for simple carousel effect
            let transformClass = 'translate-x-full opacity-0 scale-90';
            if (isActive) transformClass = 'translate-x-0 opacity-100 scale-100';
            else if (index < currentSlide) transformClass = '-translate-x-full opacity-0 scale-90';

            return (
              <div 
                key={index}
                className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-500 ease-out transform ${transformClass}`}
              >
                <div className="w-40 h-40 border-[3px] border-black flex items-center justify-center mb-10 bg-gray-50 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rotate-3">
                  <Icon size={64} strokeWidth={1.5} className="text-black" />
                </div>
                <h2 className="text-4xl font-bold mb-4 italic tracking-tighter">{slide.title}</h2>
                <p className="text-gray-500 max-w-xs leading-relaxed font-medium">{slide.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-8 mb-4">
        <div className="flex justify-center space-x-2 mb-10">
          {SLIDES.map((_, i) => (
            <div 
              key={i} 
              className={`h-2 transition-all duration-300 ${i === currentSlide ? 'w-10 bg-black' : 'w-2 bg-gray-200'}`} 
            />
          ))}
        </div>

        <Button fullWidth onClick={handleNext} size="lg">
          {currentSlide === SLIDES.length - 1 ? "Start Matching" : "Next"}
          <ArrowRight className="ml-2 w-5 h-5" />
        </Button>
        
        {currentSlide < SLIDES.length - 1 && (
          <button 
            onClick={onFinish} 
            className="w-full text-center py-5 text-sm font-bold text-gray-400 hover:text-black transition-colors"
          >
            Skip Intro
          </button>
        )}
        {currentSlide === SLIDES.length - 1 && (
           <div className="h-[60px]"></div> // Spacer
        )}
      </div>
    </div>
  );
};