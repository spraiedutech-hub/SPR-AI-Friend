
import { ChatHistory } from '@/components/chat-history';
import { type Persona } from '@/lib/types';
import { notFound } from 'next/navigation';

interface ChatPageProps {
  params: {
    persona: Persona;
  };
}

export default function ChatPage({ params }: ChatPageProps) {
  const { persona } = params;
  if (!['Rishi', 'Anu', 'Vikram', 'Meera'].includes(persona)) {
    notFound();
  }
  return <ChatHistory initialPersona={persona} />;
}
