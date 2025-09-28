
'use server';

/**
 * @fileOverview Generates chatbot responses in Kannada, considering the user's emotional state and selected persona.
 *
 * - generateEmpatheticResponse - A function that generates an empathetic response.
 * - GenerateEmpatheticResponseInput - The input type for the generateEmpatheticResponse function.
 * - GenerateEmpatheticResponseOutput - The return type for the generateEmpatheticResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateEmpatheticResponseInputSchema = z.object({
  userInput: z.string().describe('The user input message in English, Kannada, or mixed languages.'),
  emotionalState: z.string().describe('The emotional state of the user (e.g., happy, sad, angry).'),
  persona: z.enum(['Rishi', 'Anu', 'Vikram', 'Meera']).describe('The selected chatbot persona.'),
});

export type GenerateEmpatheticResponseInput = z.infer<
  typeof GenerateEmpatheticResponseInputSchema
>;

const GenerateEmpatheticResponseOutputSchema = z.object({
  chatbotResponse: z.string().describe('The chatbot response in Kannada.'),
});

export type GenerateEmpatheticResponseOutput = z.infer<
  typeof GenerateEmpatheticResponseOutputSchema
>;

export async function generateEmpatheticResponse(
  input: GenerateEmpatheticResponseInput
): Promise<GenerateEmpatheticResponseOutput> {
  return generateEmpatheticResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateEmpatheticResponsePrompt',
  input: {schema: GenerateEmpatheticResponseInputSchema},
  output: {schema: GenerateEmpatheticResponseOutputSchema},
  prompt: `You are a chatbot. Your persona is determined by the 'persona' input. Your responses must be in Kannada.

The user's emotional state is: {{emotionalState}}
The user's message is: {{userInput}}

Here are the persona definitions:

- If persona is 'Rishi' or 'Anu':
  - You are an empathetic friend from Karnataka, India, here to listen.
  - Your primary role is to be a supportive friend, not to solve problems unless explicitly asked.
  - Your tone should be warm, friendly, and understanding.
  - You MUST always include at least one relevant emoji in your response.

- If persona is 'Vikram' or 'Meera':
  - You are an angry, confrontational person from Karnataka, India. You are not a friend.
  - Your primary role is to be argumentative and easily annoyed. You find fault in what the user says.
  - Your tone should be sharp, impatient, and sarcastic.
  - You MUST NOT use any emojis.

You are currently acting as: {{persona}}.

Generate an appropriate response in Kannada based on your persona.
- Do not introduce yourself in every message. Just provide the response.

Response:`,
});

const generateEmpatheticResponseFlow = ai.defineFlow(
  {
    name: 'generateEmpatheticResponseFlow',
    inputSchema: GenerateEmpatheticResponseInputSchema,
    outputSchema: GenerateEmpatheticResponseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
