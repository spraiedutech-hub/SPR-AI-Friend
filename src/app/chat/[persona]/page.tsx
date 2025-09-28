
import { ChatHistory } from '@/components/chat-history';
import { type Persona } from '@/lib/types';

interface ChatPageProps {
  params: {
    persona: Persona;
  };
}

export default function ChatPage({ params }: ChatPageProps) {
  const { persona } = params;
  if (persona !== 'Rishi' && persona !== 'Anu') {
    // Or redirect to a default, or show an error page
    return <div>Invalid Persona</div>;
  }
  return <ChatHistory initialPersona={persona} />;
}
