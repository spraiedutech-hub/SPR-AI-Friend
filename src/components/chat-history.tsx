
'use client';

import { useEffect, useState, useCallback } from 'react';
import { Archive, FilePlus, MessageSquare, Trash2, UserCircle } from 'lucide-react';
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

function HistorySidebar() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [currentPersona, setCurrentPersona] = useState<Persona>('Rishi');
  const [isClient, setIsClient] = useState(false);
  const isMobile = useIsMobile();
  const { setOpenMobile } = useSidebar();


  useEffect(() => {
    setIsClient(true);
    try {
        const storedConversations = localStorage.getItem('chatHistory');
        if (storedConversations) {
        const parsed = JSON.parse(storedConversations) as Conversation[];
        const sorted = parsed.sort((a,b) => b.createdAt - a.createdAt);
        setConversations(sorted);

        const currentId = localStorage.getItem('currentConversationId');
        const currentConvo = sorted.find(c => c.id === currentId);

        if (currentConvo) {
            setCurrentConversationId(currentConvo.id);
            setCurrentPersona(currentConvo.persona);
        } else if (sorted.length > 0) {
            const firstConvo = sorted[0];
            setCurrentConversationId(firstConvo.id);
            setCurrentPersona(firstConvo.persona);
            localStorage.setItem('currentConversationId', firstConvo.id);
        }
        }
    } catch (e) {
        console.error("Failed to parse chat history from localStorage", e);
        localStorage.removeItem('chatHistory');
        localStorage.removeItem('currentConversationId');
    }
  }, []);

  const persistConversations = (convos: Conversation[], currentId: string | null) => {
    const sorted = convos.sort((a,b) => b.createdAt - a.createdAt);
    localStorage.setItem('chatHistory', JSON.stringify(sorted));
    if (currentId) {
        localStorage.setItem('currentConversationId', currentId);
    } else {
        localStorage.removeItem('currentConversationId');
    }
  };

  const createNewChat = (persona: Persona = 'Rishi') => {
    const newConversation: Conversation = {
      id: crypto.randomUUID(),
      title: 'New Chat',
      messages: [],
      persona: persona,
      createdAt: Date.now(),
    };
    
    setConversations(prev => {
        const newConvos = [newConversation, ...prev];
        persistConversations(newConvos, newConversation.id);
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
        localStorage.setItem('currentConversationId', id);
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
            setCurrentConversationId(nextConvo.id);
            setCurrentPersona(nextConvo.persona);
            persistConversations(newConversations, nextConvo.id);
        } else {
            setCurrentConversationId(null);
            setCurrentPersona('Rishi');
            persistConversations(newConversations, null);
            createNewChat();
        }
    } else {
        persistConversations(newConversations, currentConversationId);
    }
  }

  const clearHistory = () => {
    setConversations([]);
    setCurrentConversationId(null);
    localStorage.removeItem('chatHistory');
    localStorage.removeItem('currentConversationId');
    createNewChat();
  }

  const updateConversation = useCallback((id: string, updates: Partial<Conversation>) => {
    setConversations(prev => {
        const newConvos = prev.map(c => c.id === id ? {...c, ...updates} : c);
        persistConversations(newConvos, id);
        return newConvos;
    });
  }, []);
  
  const getConversation = (id: string | null) => {
    if (!id) return null;
    return conversations.find(c => c.id === id) || null;
  }

  const handlePersonaForNewChat = (persona: Persona) => {
    setCurrentPersona(persona);
    if (!currentConversationId || conversations.find(c => c.id === currentConversationId)?.messages.length > 0) {
      createNewChat(persona);
    } else {
      updateConversation(currentConversationId, { persona });
    }
  };

  return (
    <>
      <Sidebar side="left" collapsible="icon">
        <SidebarHeader>
          <SidebarTrigger />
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
                            <UserCircle className={cn(convo.persona === 'Anu' && "text-accent")} />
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

export function ChatHistory() {
    return (
        <SidebarProvider>
            <HistorySidebar />
        </SidebarProvider>
    )
}
