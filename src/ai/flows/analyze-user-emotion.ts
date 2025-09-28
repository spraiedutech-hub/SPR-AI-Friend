'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing the emotional state of user messages.
 *
 * - analyzeUserEmotion - A function that analyzes the emotional state of user messages.
 * - AnalyzeUserEmotionInput - The input type for the analyzeUserEmotion function.
 * - AnalyzeUserEmotionOutput - The return type for the analyzeUserEmotion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUserEmotionInputSchema = z.object({
  message: z.string().describe('The user message to analyze.'),
});
export type AnalyzeUserEmotionInput = z.infer<typeof AnalyzeUserEmotionInputSchema>;

const AnalyzeUserEmotionOutputSchema = z.object({
  emotion: z.string().describe('The detected emotion in the user message.'),
  sentimentScore: z.number().describe('The sentiment score of the user message.'),
});
export type AnalyzeUserEmotionOutput = z.infer<typeof AnalyzeUserEmotionOutputSchema>;

export async function analyzeUserEmotion(input: AnalyzeUserEmotionInput): Promise<AnalyzeUserEmotionOutput> {
  return analyzeUserEmotionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeUserEmotionPrompt',
  input: {schema: AnalyzeUserEmotionInputSchema},
  output: {schema: AnalyzeUserEmotionOutputSchema},
  prompt: `You are an AI that analyzes the emotion in a user message.

  Analyze the following message and determine the predominant emotion and a sentiment score from -1 to 1 (negative to positive).

  Message: {{{message}}}

  Respond with the emotion and sentiment score.
  `,
});

const analyzeUserEmotionFlow = ai.defineFlow(
  {
    name: 'analyzeUserEmotionFlow',
    inputSchema: AnalyzeUserEmotionInputSchema,
    outputSchema: AnalyzeUserEmotionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
