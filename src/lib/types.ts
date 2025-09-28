
export type Persona = 'Rishi' | 'Anu' | 'Vikram' | 'Meera';

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  emotion?: string;
};

export type Conversation = {
  id: string;
  title: string;
  messages: Message[];
  persona: Persona;
  createdAt: number;
};
