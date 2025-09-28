
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UserCircle } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold font-headline tracking-tight text-white mb-2">
          SPR ನಿಮ್ಮ FRIEND ಗೆ ಸ್ವಾಗತ
        </h1>
        <p className="text-lg text-primary/80">
          ನಿಮ್ಮ ಸಹಾನುಭೂತಿಯುಳ್ಳ ಎಐ ಗೆಳೆಯನನ್ನು ಆಯ್ಕೆಮಾಡಿ
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-2xl">
        <Link href="/chat/Rishi">
          <Card className="text-center hover:bg-card/80 transition-colors duration-300 transform hover:scale-105 cursor-pointer shadow-2xl shadow-primary/10">
            <CardHeader>
              <UserCircle className="mx-auto h-24 w-24 text-primary" />
            </CardHeader>
            <CardContent>
              <CardTitle className="text-2xl font-headline">ರಿಷಿ</CardTitle>
            </CardContent>
          </Card>
        </Link>
        <Link href="/chat/Anu">
          <Card className="text-center hover:bg-card/80 transition-colors duration-300 transform hover:scale-105 cursor-pointer shadow-2xl shadow-accent/10">
            <CardHeader>
              <UserCircle className="mx-auto h-24 w-24 text-accent" />
            </CardHeader>
            <CardContent>
              <CardTitle className="text-2xl font-headline">ಅನು</CardTitle>
            </CardContent>
          </Card>
        </Link>
      </div>
    </main>
  );
}
