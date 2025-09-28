'use client';

import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';

interface HeartStyle {
  left: string;
  animationDuration: string;
  animationDelay: string;
  opacity: number;
  width: string;
  height: string;
}

const FloatingHearts = () => {
  const [hearts, setHearts] = useState<HeartStyle[]>([]);

  useEffect(() => {
    const createHearts = () => {
      const newHearts = Array.from({ length: 20 }).map(() => ({
        left: `${Math.random() * 100}%`,
        animationDuration: `${Math.random() * 10 + 10}s`,
        animationDelay: `${Math.random() * 10}s`,
        opacity: Math.random() * 0.5 + 0.2,
        width: `${Math.random() * 20 + 10}px`,
        height: `${Math.random() * 20 + 10}px`,
      }));
      setHearts(newHearts);
    };

    createHearts();
  }, []);

  return (
    <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10">
      {hearts.map((style, i) => (
        <Heart
          key={i}
          className="absolute bottom-0 text-red-500/30 fill-red-500/30 animate-float-heart"
          style={style}
        />
      ))}
    </div>
  );
};

export default FloatingHearts;
