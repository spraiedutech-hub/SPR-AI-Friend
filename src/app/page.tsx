
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Heart } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { SplashScreen } from '@/components/splash-screen';
import { cn } from '@/lib/utils';

export default function Home() {
  const rishiAvatar = PlaceHolderImages.find(img => img.id === 'rishi-avatar');
  const anuAvatar = PlaceHolderImages.find(img => img.id === 'anu-avatar');
  const vikramAvatar = PlaceHolderImages.find(img => img.id === 'vikram-avatar');
  const meeraAvatar = PlaceHolderImages.find(img => img.id === 'meera-avatar');

  const [showSplash, setShowSplash] = useState(true);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const splashTimer = setTimeout(() => {
      setShowSplash(false);
    }, 3000); // Splash screen duration

    const contentTimer = setTimeout(() => {
      setShowContent(true);
    }, 3200); // Content appears shortly after splash starts fading

    return () => {
      clearTimeout(splashTimer);
      clearTimeout(contentTimer);
    };
  }, []);

  return (
    <>
      <SplashScreen isVisible={showSplash} />
      <main className={cn("flex min-h-screen flex-col items-center justify-center p-8 transition-opacity duration-1000", showContent ? 'opacity-100 animate-fade-in-slow' : 'opacity-0')}>
        <div className="text-center mb-12">
          <Heart className="mx-auto h-12 w-12 text-red-500 fill-red-500 mb-4 animate-pulse" />
          <h1 className="text-4xl font-bold font-headline tracking-tight text-white mb-2">
            ನಿಮ್ಮ SPR AI FRIEND, ಸ್ವಾಗತ
          </h1>
          <p className="text-lg text-primary/80">
            ನಿಮ್ಮ ಸಹಾನುಭೂತಿಯುಳ್ಳ AI ಗೆಳೆಯನನ್ನು ಆಯ್ಕೆಮಾಡಿ
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 w-full max-w-5xl">
          <Link href="/chat/Rishi">
            <Card className="text-center hover:bg-card/80 transition-colors duration-300 transform hover:scale-105 cursor-pointer shadow-2xl shadow-primary/10">
              <CardHeader>
                {rishiAvatar && (
                  <Image
                    src={rishiAvatar.imageUrl}
                    alt={rishiAvatar.description}
                    width={96}
                    height={96}
                    data-ai-hint={rishiAvatar.imageHint}
                    className="mx-auto h-24 w-24 rounded-full object-cover"
                  />
                )}
              </CardHeader>
              <CardContent>
                <CardTitle className="text-2xl font-headline">ರಿಷಿ</CardTitle>
              </CardContent>
            </Card>
          </Link>
          <Link href="/chat/Anu">
            <Card className="text-center hover:bg-card/80 transition-colors duration-300 transform hover:scale-105 cursor-pointer shadow-2xl shadow-accent/10">
              <CardHeader>
                {anuAvatar && (
                   <Image
                    src={anuAvatar.imageUrl}
                    alt={anuAvatar.description}
                    width={96}
                    height={96}
                    data-ai-hint={anuAvatar.imageHint}
                    className="mx-auto h-24 w-24 rounded-full object-cover"
                  />
                )}
              </CardHeader>
              <CardContent>
                <CardTitle className="text-2xl font-headline">ಅನು</CardTitle>
              </CardContent>
            </Card>
          </Link>
          <Link href="/chat/Vikram">
            <Card className="text-center hover:bg-card/80 transition-colors duration-300 transform hover:scale-105 cursor-pointer shadow-2xl shadow-destructive/20">
              <CardHeader>
                {vikramAvatar && (
                   <Image
                    src={vikramAvatar.imageUrl}
                    alt={vikramAvatar.description}
                    width={96}
                    height={96}
                    data-ai-hint={vikramAvatar.imageHint}
                    className="mx-auto h-24 w-24 rounded-full object-cover"
                  />
                )}
              </CardHeader>
              <CardContent>
                <CardTitle className="text-2xl font-headline">ಕೋಪಗೊಂಡ ವಿಕ್ರಮ್</CardTitle>
              </CardContent>
            </Card>
          </Link>
          <Link href="/chat/Meera">
            <Card className="text-center hover:bg-card/80 transition-colors duration-300 transform hover:scale-105 cursor-pointer shadow-2xl shadow-destructive/20">
              <CardHeader>
                {meeraAvatar && (
                   <Image
                    src={meeraAvatar.imageUrl}
                    alt={meeraAvatar.description}
                    width={96}
                    height={96}
                    data-ai-hint={meeraAvatar.imageHint}
                    className="mx-auto h-24 w-24 rounded-full object-cover"
                  />
                )}
              </CardHeader>
              <CardContent>
                <CardTitle className="text-2xl font-headline">ಕೋಪಗೊಂಡ ಮೀರಾ</CardTitle>
              </CardContent>
            </Card>
          </Link>
        </div>
      </main>
    </>
  );
}
