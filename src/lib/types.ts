export type Persona = 'Rishi' | 'Anu';

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  emotion?: string;
};
