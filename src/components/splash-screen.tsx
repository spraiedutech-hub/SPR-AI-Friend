
'use client';

import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SplashScreenProps {
  isVisible: boolean;
}

export function SplashScreen({ isVisible }: SplashScreenProps) {
  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex flex-col items-center justify-center bg-background transition-opacity duration-1000',
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      )}
    >
       <div className="absolute inset-0" style={{ background: 'linear-gradient(-45deg, hsl(var(--background)), hsl(var(--secondary)), hsl(var(--background)), hsl(var(--accent)))', backgroundSize: '400% 400%' }} />
       <div className="z-10 text-center animate-fade-in">
        <Heart className="mx-auto h-24 w-24 text-red-500 fill-red-500 mb-6 animate-pulse" />
        <h1 className="text-6xl font-bold font-headline tracking-tight text-white">
          SPR AI
        </h1>
      </div>
    </div>
  );
}
