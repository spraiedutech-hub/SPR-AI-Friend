
'use client';

import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';

interface SplashScreenProps {
  isVisible: boolean;
}

declare global {
  interface Window {
    particlesJS: any;
  }
}

export function SplashScreen({ isVisible }: SplashScreenProps) {

  useEffect(() => {
    if (isVisible && window.particlesJS) {
      window.particlesJS('particles-js', {
        "particles": {
          "number": {
            "value": 80,
            "density": {
              "enable": true,
              "value_area": 800
            }
          },
          "color": {
            "value": "#ffffff"
          },
          "shape": {
            "type": "circle",
            "stroke": {
              "width": 0,
              "color": "#000000"
            },
          },
          "opacity": {
            "value": 0.5,
            "random": false,
            "anim": {
              "enable": false,
              "speed": 1,
              "opacity_min": 0.1,
              "sync": false
            }
          },
          "size": {
            "value": 3,
            "random": true,
            "anim": {
              "enable": false,
              "speed": 40,
              "size_min": 0.1,
              "sync": false
            }
          },
          "line_linked": {
            "enable": true,
            "distance": 150,
            "color": "#ffffff",
            "opacity": 0.4,
            "width": 1
          },
          "move": {
            "enable": true,
            "speed": 6,
            "direction": "none",
            "random": false,
            "straight": false,
            "out_mode": "out",
            "bounce": false,
            "attract": {
              "enable": false,
              "rotateX": 600,
              "rotateY": 1200
            }
          }
        },
        "interactivity": {
          "detect_on": "canvas",
          "events": {
            "onhover": {
              "enable": true,
              "mode": "repulse"
            },
            "onclick": {
              "enable": true,
              "mode": "push"
            },
            "resize": true
          },
          "modes": {
            "grab": {
              "distance": 400,
              "line_linked": {
                "opacity": 1
              }
            },
            "bubble": {
              "distance": 400,
              "size": 40,
              "duration": 2,
              "opacity": 8,
              "speed": 3
            },
            "repulse": {
              "distance": 200,
              "duration": 0.4
            },
            "push": {
              "particles_nb": 4
            },
            "remove": {
              "particles_nb": 2
            }
          }
        },
        "retina_detect": true
      });
    }
  }, [isVisible]);


  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex flex-col items-center justify-center bg-background transition-opacity duration-1000',
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      )}
    >
       <div id="particles-js" className="absolute inset-0" style={{ background: 'linear-gradient(-45deg, hsl(var(--background)), hsl(var(--secondary)), hsl(var(--background)), hsl(var(--accent)))', backgroundSize: '400% 400%' }} />
       <div className="z-10 text-center [perspective:1000px]">
        <Heart className="mx-auto h-24 w-24 text-red-500 fill-red-500 mb-6 animate-pulse" />
        <h1 className="text-6xl font-bold font-headline tracking-tight text-white animate-rotate-y">
          SPR AI
        </h1>
      </div>
    </div>
  );
}
