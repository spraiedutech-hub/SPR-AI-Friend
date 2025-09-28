
'use client';

import { useEffect, useState, useCallback } from 'react';
import { Archive, ArrowLeft, FilePlus, UserCircle, Trash2 } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  SidebarFooter,
  SidebarMenuAction,
} from '@/components/ui/sidebar';
import { ChatInterface } from './chat-interface';
import { type Conversation, type Persona } from '@/lib/types';
import { Button } from './ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useIsMobile } from '@/hooks/use-mobile';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

function HistorySidebar({ initialPersona }: { initialPersona: Persona }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [currentPersona, setCurrentPersona] = useState<Persona>(initialPersona);
  const [isClient, setIsClient] = useState(false);
  const isMobile = useIsMobile();
  const { setOpenMobile } = useSidebar();
  const router = useRouter();


  useEffect(() => {
    setIsClient(true);
    let loadedConvos: Conversation[] = [];
    try {
        const storedConversations = localStorage.getItem('chatHistory');
        if (storedConversations) {
          const parsed = JSON.parse(storedConversations) as Conversation[];
          loadedConvos = parsed.sort((a,b) => b.createdAt - a.createdAt);
          setConversations(loadedConvos);
        }
    } catch (e) {
        console.error("Failed to parse chat history from localStorage", e);
        localStorage.removeItem('chatHistory');
    }
    
    // The user has navigated to a persona, we should respect that choice.
    // We will create a new chat for this persona if no messages have been sent.
    const lastId = localStorage.getItem('currentConversationId');
    const lastConvo = loadedConvos.find(c => c.id === lastId);
    
    if (lastConvo && lastConvo.persona === initialPersona && lastConvo.messages.length > 0) {
      setCurrentConversationId(lastConvo.id);
      setCurrentPersona(lastConvo.persona);
    } else if (lastConvo && lastConvo.messages.length === 0) {
      // Last conversation was empty, let's just switch its persona.
      const updatedConvo = { ...lastConvo, persona: initialPersona, title: 'New Chat' };
      const otherConvos = loadedConvos.filter(c => c.id !== lastId);
      const newConvos = [updatedConvo, ...otherConvos];
      setConversations(newConvos);
      setCurrentConversationId(updatedConvo.id);
      setCurrentPersona(updatedConvo.persona);
      persistState(newConvos, updatedConvo.id);
    }
    else {
      createNewChat(initialPersona);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPersona]);

  const persistState = (convos: Conversation[], currentId: string | null) => {
    const sorted = convos.sort((a,b) => b.createdAt - a.createdAt);
    localStorage.setItem('chatHistory', JSON.stringify(sorted));
    if (currentId) {
        localStorage.setItem('currentConversationId', currentId);
    } else {
        localStorage.removeItem('currentConversationId');
    }
  };

  const createNewChat = (persona: Persona) => {
    const newConversation: Conversation = {
      id: crypto.randomUUID(),
      title: 'New Chat',
      messages: [],
      persona: persona,
      createdAt: Date.now(),
    };
    
    setConversations(prev => {
        const newConvos = [newConversation, ...prev.filter(c => c.messages.length > 0)]; // Don't keep old empty chats
        persistState(newConvos, newConversation.id);
        return newConvos;
    });

    setCurrentConversationId(newConversation.id);
    setCurrentPersona(persona);

    if(isMobile) {
        setOpenMobile(false);
    }
    return newConversation.id;
  };

  const selectConversation = (id: string) => {
    const conversation = conversations.find(c => c.id === id);
    if (conversation) {
        setCurrentConversationId(id);
        setCurrentPersona(conversation.persona);
        persistState(conversations, id);
        // Also update URL to reflect the persona of the selected chat
        router.replace(`/chat/${conversation.persona}`, { scroll: false });
    }
    if(isMobile) {
        setOpenMobile(false);
    }
  };

  const deleteConversation = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    
    const newConversations = conversations.filter(c => c.id !== id);
    setConversations(newConversations);

    if (currentConversationId === id) {
        const nextConvo = newConversations.length > 0 ? newConversations[0] : null;
        if (nextConvo) {
            selectConversation(nextConvo.id)
        } else {
            setCurrentConversationId(null);
            setCurrentPersona('Rishi');
            persistState(newConversations, null);
            createNewChat('Rishi');
            router.replace('/chat/Rishi', { scroll: false });
        }
    } else {
        persistState(newConversations, currentConversationId);
    }
  }

  const clearHistory = () => {
    setConversations([]);
    setCurrentConversationId(null);
    persistState([], null);
    createNewChat(currentPersona);
  }

  const updateConversation = useCallback((id: string, updates: Partial<Conversation>) => {
    setConversations(prev => {
        const newConvos = prev.map(c => c.id === id ? {...c, ...updates} : c);
        persistState(newConvos, id);
        return newConvos;
    });
  }, []);
  
  const getConversation = (id: string | null) => {
    if (!id) return null;
    return conversations.find(c => c.id === id) || null;
  }

  const handlePersonaForNewChat = (persona: Persona) => {
    setCurrentPersona(persona);
    const currentConvo = getConversation(currentConversationId);
    if (!currentConvo || currentConvo.messages.length > 0) {
      const newId = createNewChat(persona);
      router.push(`/chat/${persona}`);

    } else if (currentConversationId) {
      updateConversation(currentConversationId, { persona });
      router.replace(`/chat/${persona}`, { scroll: false });
    }
  };

  const getIconColor = (persona: Persona) => {
    switch(persona) {
        case 'Anu':
            return "text-accent";
        case 'Vikram':
        case 'Meera':
            return "text-destructive";
        default:
            return "";
    }
  }

  return (
    <>
      <Sidebar side="left" collapsible="icon">
        <SidebarHeader className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => router.push('/')} className="gap-2">
                <ArrowLeft /> Back
            </Button>
          <SidebarTrigger className="hidden md:flex" />
        </SidebarHeader>
        <SidebarContent className="p-2">
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => createNewChat(currentPersona)} tooltip="New Chat">
                        <FilePlus />
                        New Chat
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
          <div className="flex-1 overflow-y-auto">
            <SidebarMenu>
                {isClient && conversations.map(convo => (
                    <SidebarMenuItem key={convo.id}>
                        <SidebarMenuButton 
                            onClick={() => selectConversation(convo.id)} 
                            isActive={currentConversationId === convo.id}
                            tooltip={convo.title}
                        >
                            <UserCircle className={cn(getIconColor(convo.persona))} />
                            <span>{convo.title}</span>
                        </SidebarMenuButton>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <SidebarMenuAction showOnHover>
                                    <Trash2/>
                                </SidebarMenuAction>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This action cannot be undone. This will permanently delete this conversation.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={(e) => deleteConversation(e, convo.id)}>Continue</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
          </div>
        </SidebarContent>
        <SidebarFooter>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="ghost" className="w-full justify-start gap-2 p-2 h-auto text-sm">
                        <Archive/>
                        <span className="group-data-[collapsible=icon]:hidden">Clear History</span>
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will delete all your conversations. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={clearHistory}>Clear All</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="flex flex-col items-center justify-center p-0 md:p-4">
        <ChatInterface 
            key={currentConversationId}
            conversation={getConversation(currentConversationId)}
            onUpdateConversation={updateConversation}
            onNewConversation={createNewChat}
            onPersonaChange={handlePersonaForNewChat}
        />
      </SidebarInset>
    </>
  );
}

export function ChatHistory({ initialPersona }: { initialPersona: Persona }) {
    return (
        <SidebarProvider>
            <HistorySidebar initialPersona={initialPersona} />
        </SidebarProvider>
    )
}
