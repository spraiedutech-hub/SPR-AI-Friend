
'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { getAiResponse } from '@/app/actions';
import type { Message, Persona, Conversation } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Heart, Loader2, SendHorizonal, User, Angry } from 'lucide-react';
import Image from 'next/image';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { SidebarTrigger } from './ui/sidebar';


function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="icon" disabled={pending} className="shrink-0 rounded-full" aria-label="ಸಂದೇಶ ಕಳುಹಿಸಿ">
      {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : <SendHorizonal className="h-5 w-5" />}
    </Button>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 p-4 animate-fade-in">
      <Avatar className="h-9 w-9">
        <AvatarFallback>
          <Heart className="h-5 w-5" />
        </AvatarFallback>
      </Avatar>
      <div className="flex items-center gap-1">
        <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" />
      </div>
    </div>
  );
}

interface ChatInterfaceProps {
    conversation: Conversation | null;
    onUpdateConversation: (id: string, updates: Partial<Conversation>) => void;
    onNewConversation: (persona: Persona) => string;
    onPersonaChange: (persona: Persona) => void;
}

export function ChatInterface({ conversation, onUpdateConversation, onNewConversation, onPersonaChange }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [persona, setPersona] = useState<Persona>('Rishi');
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  
  const rishiAvatar = PlaceHolderImages.find(img => img.id === 'rishi-avatar');
  const anuAvatar = PlaceHolderImages.find(img => img.id === 'anu-avatar');
  const vikramAvatar = PlaceHolderImages.find(img => img.id === 'vikram-avatar');
  const meeraAvatar = PlaceHolderImages.find(img => img.id === 'meera-avatar');


  useEffect(() => {
    if (conversation) {
      setMessages(conversation.messages);
      setPersona(conversation.persona);
    } else {
      setMessages([]);
      setPersona('Rishi');
    }
  }, [conversation]);


  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);


  const handlePersonaChange = (newPersona: Persona) => {
    setPersona(newPersona);
    onPersonaChange(newPersona);
  }

  const handleFormSubmit = (formData: FormData) => {
    const userInput = formData.get('userInput') as string;
    if (!userInput.trim()) return;

    let currentConversationId = conversation?.id;
    if (!currentConversationId) {
        currentConversationId = onNewConversation(persona);
    }
    
    const newOptimisticMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: userInput,
    };
    
    const newMessages = [...messages, newOptimisticMessage];
    setMessages(newMessages);

    if(messages.length === 0 && currentConversationId) {
        const title = userInput.split(' ').slice(0,3).join(' ');
        onUpdateConversation(currentConversationId, { title, messages: newMessages });
    } else if (currentConversationId) {
        onUpdateConversation(currentConversationId, { messages: newMessages });
    }

    formRef.current?.reset();


    startTransition(async () => {
      const result = await getAiResponse(formData);
      
      let finalMessages: Message[];

      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'ಕ್ಷಮಿಸಿ, ದೋಷ ಕಂಡುಬಂದಿದೆ',
          description: "ನಿಮ್ಮ ಸ್ನೇಹಿತ ಸದ್ಯಕ್ಕೆ ಲಭ്യമಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
        });
        finalMessages = messages; // Revert to original messages on error
      } else if (result.chatbotResponse) {
        const aiMessage: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: result.chatbotResponse,
          emotion: result.emotion,
        };
        finalMessages = [...messages, newOptimisticMessage, aiMessage];
      } else {
        finalMessages = messages;
      }
      
      setMessages(finalMessages);
      if (currentConversationId) {
        onUpdateConversation(currentConversationId, { messages: finalMessages });
      }
    });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  };
  
  if (!conversation) {
    return (
        <Card className="w-full h-full max-h-[800px] flex flex-col items-center justify-center shadow-2xl shadow-primary/10 relative overflow-hidden">
            <div className="flex flex-col items-center justify-center h-full text-center pt-20 text-blue-900">
                <Heart size={48} className="mb-4 text-red-500 fill-red-500 animate-pulse" />
                <p className="text-lg font-medium text-blue-900">ನಿಮ್ಮ ಸಹಾನುಭೂತಿಯ ಪ್ರಯಾಣ ಇಲ್ಲಿಂದ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ.</p>
                <p className="text-blue-900">ಚಾಟ್ ಪ್ರಾರಂಭಿಸಲು ದಯವಿಟ್ಟು ಸಂಭಾಷಣೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.</p>
            </div>
        </Card>
    );
  }

  const getPersonaDetails = () => {
    switch (persona) {
      case 'Rishi':
        return { avatar: rishiAvatar, name: 'ರಿಷಿ', description: 'ನಿಮ್ಮ ಸುಖ ದುಃಖ ಹಂಚಿಕೊಳ್ಳಲು ನಾನಿದ್ದೇನೆ' };
      case 'Anu':
        return { avatar: anuAvatar, name: 'ಅನು', description: 'ನಿಮ್ಮ ಸುಖ ದುಃಖ ಹಂಚಿಕೊಳ್ಳಲು ನಾನಿದ್ದೇನೆ' };
      case 'Vikram':
        return { avatar: vikramAvatar, name: 'ಕೋಪಗೊಂಡ ವಿಕ್ರಮ್', description: 'ಕೋಪಗೊಂಡ ಮತ್ತು ಯಾವಾಗಲೂ ವಾದಿಸಲು ಸಿದ್ಧ' };
      case 'Meera':
        return { avatar: meeraAvatar, name: 'ಕೋಪಗೊಂಡ ಮೀರಾ', description: 'ಕೋಪಗೊಂಡ ಮತ್ತು ಯಾವಾಗಲೂ ವಾದಿಸಲು ಸಿದ್ಧ' };
      default:
        return { avatar: rishiAvatar, name: 'ರಿಷಿ', description: 'ನಿಮ್ಮ ಸುಖ ದುಃಖ ಹಂಚಿಕೊಳ್ಳಲು ನಾನಿದ್ದೇನೆ' };
    }
  };

  const { avatar: selectedAvatar, name: selectedName, description: selectedDescription } = getPersonaDetails();
  const isAngryPersona = persona === 'Vikram' || persona === 'Meera';


  return (
    <TooltipProvider>
      <Card className="w-full h-full max-h-[800px] flex flex-col shadow-2xl shadow-primary/10 relative overflow-hidden">
        <div className={cn("absolute top-4 right-4", isAngryPersona ? "text-destructive" : "text-red-500/80")}>
          {isAngryPersona ? <Angry className="h-8 w-8 animate-pulse" /> : <Heart className="h-8 w-8 animate-pulse" fill="currentColor" />}
        </div>
        <CardHeader className="border-b">
          <div className="flex items-center gap-4">
              <SidebarTrigger className="md:hidden" />
              {selectedAvatar && (
                <Image
                  src={selectedAvatar.imageUrl}
                  alt={selectedAvatar.description}
                  width={64}
                  height={64}
                  data-ai-hint={selectedAvatar.imageHint}
                  className="h-16 w-16 rounded-full object-cover"
                />
              )}
              <div>
                 <CardTitle className="text-sm font-bold text-primary border border-primary/50 p-1 rounded-md animate-pulse inline-block">SPR AI</CardTitle>
                <CardTitle className="font-headline text-2xl flex items-center gap-2">
                   {selectedName}
                </CardTitle>
                <CardDescription>{selectedDescription}</CardDescription>
              </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0 bg-white/80">
          <ScrollArea className="h-full" ref={scrollAreaRef}>
            <div className="p-4 space-y-6">
              {messages.length === 0 && (
                 <div className="flex flex-col items-center justify-center h-full text-center pt-20 text-blue-900">
                    {isAngryPersona ? <Angry size={48} className="mb-4 text-destructive animate-pulse" /> : <Heart size={48} className="mb-4 text-red-500 fill-red-500 animate-pulse" />}
                    <p className="text-lg font-medium text-blue-900">{isAngryPersona ? "ನಿಮಗೆ ಏನು ಬೇಕು?" : "ನಿಮ್ಮ ಸಹಾನುಭೂತಿಯ ಪ್ರಯಾಣ ಇಲ್ಲಿಂದ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ."}</p>
                    <p className="text-blue-900">{isAngryPersona ? `ನಾನು ${selectedName}.` : `ನಮಸ್ಕಾರ, ನಾನು ${selectedName}.`}</p>
                 </div>
              )}
              {messages.map(message => (
                <div key={message.id} className={cn('flex gap-3 animate-fade-in', message.role === 'user' ? 'justify-end' : 'justify-start')}>
                  {message.role === 'assistant' && (
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className={cn(
                        persona === 'Anu' && 'bg-accent/20 text-accent',
                        isAngryPersona && 'bg-destructive/20 text-destructive'
                      )}>
                        {isAngryPersona ? <Angry className="h-5 w-5" /> : <Heart className="h-5 w-5" />}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      'max-w-[75%] rounded-2xl p-3 text-sm whitespace-pre-wrap',
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-br-none'
                        : 'rounded-bl-none text-blue-900',
                      message.role === 'assistant' &&
                        (persona === 'Rishi'
                          ? 'bg-card-foreground/5'
                          : persona === 'Anu' ? 'bg-accent/10' : 'bg-destructive/10')
                    )}
                  >
                    <p>{message.content}</p>
                    {message.role === 'assistant' && message.emotion && !isAngryPersona && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                           <Badge variant="secondary" className="mt-2 capitalize cursor-default">{message.emotion}</Badge>
                        </TooltipTrigger>
                        <TooltipContent>
                           <p>ಪತ್ತೆಯಾದ ಭಾವನೆ</p>
                        </TooltipContent>
                     </Tooltip>
                    )}
                  </div>
                   {message.role === 'user' && (
                    <Avatar className="h-9 w-9">
                      <AvatarFallback>
                        <User className="h-5 w-5" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              {isPending && <TypingIndicator />}
            </div>
          </ScrollArea>
        </CardContent>
        <CardFooter className="p-4 border-t">
          <form action={handleFormSubmit} ref={formRef} className="flex w-full items-start gap-2">
            <input type="hidden" name="persona" value={persona} />
            <Textarea
              name="userInput"
              placeholder="ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ಇಂಗ್ಲಿಷ್ ಅಥವಾ ಕನ್ನಡದಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ..."
              className="flex-1 resize-none min-h-[40px] max-h-32 bg-input rounded-2xl border-0 focus-visible:ring-2 focus-visible:ring-ring"
              onKeyDown={handleKeyDown}
              ref={textAreaRef}
            />
            <SubmitButton />
          </form>
        </CardFooter>
      </Card>
    </TooltipProvider>
  );
}
