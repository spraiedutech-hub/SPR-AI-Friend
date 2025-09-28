'use server';

/**
 * @fileOverview A Genkit flow to process user input in English, Kannada, or a mix of both (code-switching).
 *
 * - processInputLanguage - A function that processes the user input.
 * - ProcessInputLanguageInput - The input type for the processInputLanguage function.
 * - ProcessInputLanguageOutput - The return type for the processInputLanguage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProcessInputLanguageInputSchema = z.object({
  userInput: z
    .string()
    .describe('The user input, which can be in English, Kannada, or a mix of both.'),
});
export type ProcessInputLanguageInput = z.infer<typeof ProcessInputLanguageInputSchema>;

const ProcessInputLanguageOutputSchema = z.object({
  processedInput: z
    .string()
    .describe('The processed user input, which will be in English.'),
});
export type ProcessInputLanguageOutput = z.infer<typeof ProcessInputLanguageOutputSchema>;

export async function processInputLanguage(input: ProcessInputLanguageInput): Promise<ProcessInputLanguageOutput> {
  return processInputLanguageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'processInputLanguagePrompt',
  input: {schema: ProcessInputLanguageInputSchema},
  output: {schema: ProcessInputLanguageOutputSchema},
  prompt: `You will receive user input that may be in English, Kannada, or a mix of both.

  Your task is to process the input and return it in English.

  User Input: {{{userInput}}}`,
});

const processInputLanguageFlow = ai.defineFlow(
  {
    name: 'processInputLanguageFlow',
    inputSchema: ProcessInputLanguageInputSchema,
    outputSchema: ProcessInputLanguageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
