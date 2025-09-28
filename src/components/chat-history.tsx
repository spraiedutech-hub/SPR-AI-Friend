
'use client';

import { useEffect, useState } from 'react';
import { Archive, FilePlus, MessageSquare, Trash2 } from 'lucide-react';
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
import { type Conversation } from '@/lib/types';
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

function HistorySidebar() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);
  const isMobile = useIsMobile();
  const { setOpenMobile } = useSidebar();


  useEffect(() => {
    setIsClient(true);
    const storedConversations = localStorage.getItem('chatHistory');
    if (storedConversations) {
      const parsed = JSON.parse(storedConversations) as Conversation[];
      setConversations(parsed.sort((a,b) => b.createdAt - a.createdAt));
      const currentId = localStorage.getItem('currentConversationId');
      if (currentId && parsed.some(c => c.id === currentId)) {
        setCurrentConversationId(currentId);
      } else if (parsed.length > 0) {
        setCurrentConversationId(parsed[0].id);
        localStorage.setItem('currentConversationId', parsed[0].id);
      }
    }
  }, []);

  useEffect(() => {
    if (isClient) {
        const sorted = conversations.sort((a,b) => b.createdAt - a.createdAt);
        localStorage.setItem('chatHistory', JSON.stringify(sorted));
        if (currentConversationId) {
            localStorage.setItem('currentConversationId', currentConversationId);
        }
    }
  }, [conversations, currentConversationId, isClient]);

  const createNewChat = () => {
    const newConversation: Conversation = {
      id: crypto.randomUUID(),
      title: 'New Chat',
      messages: [],
      createdAt: Date.now(),
    };
    setConversations(prev => [newConversation, ...prev]);
    setCurrentConversationId(newConversation.id);
    if(isMobile) {
        setOpenMobile(false);
    }
  };

  const selectConversation = (id: string) => {
    setCurrentConversationId(id);
    if(isMobile) {
        setOpenMobile(false);
    }
  };

  const deleteConversation = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setConversations(prev => prev.filter(c => c.id !== id));
    if (currentConversationId === id) {
        const remainingConversations = conversations.filter(c => c.id !== id);
        if (remainingConversations.length > 0) {
            const nextId = remainingConversations.sort((a, b) => b.createdAt - a.createdAt)[0].id;
            setCurrentConversationId(nextId);
        } else {
            setCurrentConversationId(null);
            createNewChat();
        }
    }
  }

  const clearHistory = () => {
    setConversations([]);
    setCurrentConversationId(null);
    localStorage.removeItem('chatHistory');
    localStorage.removeItem('currentConversationId');
    createNewChat();
  }

  const updateConversationTitle = (id: string, title: string) => {
    setConversations(prev => prev.map(c => c.id === id ? {...c, title} : c));
  }

  const getConversation = (id: string | null) => {
    if (!id) return null;
    return conversations.find(c => c.id === id) || null;
  }

  return (
    <>
      <Sidebar side="left" collapsible="icon">
        <SidebarHeader>
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarContent className="p-2">
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton onClick={createNewChat} tooltip="New Chat">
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
                            <MessageSquare />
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
            onNewMessage={(title) => currentConversationId && updateConversationTitle(currentConversationId, title)}
            onNewConversation={createNewChat}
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
