'use server';

import { processInputLanguage } from '@/ai/flows/process-input-language';
import { analyzeUserEmotion } from '@/ai/flows/analyze-user-emotion';
import { generateEmpatheticResponse } from '@/ai/flows/generate-empathetic-response';
import type { Persona } from '@/lib/types';

export type AIResponse = {
  chatbotResponse?: string;
  emotion?: string;
  error?: string;
};

export async function getAiResponse(formData: FormData): Promise<AIResponse> {
  const userInput = formData.get('userInput') as string;
  const persona = formData.get('persona') as Persona;

  if (!userInput || userInput.trim().length === 0) {
    return { error: 'Message cannot be empty.' };
  }
  if (!persona || !['Rishi', 'Anu'].includes(persona)) {
    return { error: 'Invalid persona selected.' };
  }

  try {
    const processedLanguageResult = await processInputLanguage({ userInput });
    if (!processedLanguageResult?.processedInput) {
      console.error('Language processing failed:', processedLanguageResult);
      throw new Error('Could not process input language.');
    }
    
    const emotionResult = await analyzeUserEmotion({ message: processedLanguageResult.processedInput });
    if (!emotionResult?.emotion) {
      console.error('Emotion analysis failed:', emotionResult);
      throw new Error('Could not analyze user emotion.');
    }
    const { emotion } = emotionResult;

    const empatheticResponseResult = await generateEmpatheticResponse({
      userInput: userInput,
      emotionalState: emotion,
      persona: persona,
    });
    if (!empatheticResponseResult?.chatbotResponse) {
      console.error('Response generation failed:', empatheticResponseResult);
      throw new Error('Could not generate an empathetic response.');
    }
    
    return {
      chatbotResponse: empatheticResponseResult.chatbotResponse,
      emotion: emotion,
    };
  } catch (e) {
    console.error('AI action error:', e);
    return {
      error: 'An error occurred while generating a response. Please try again.',
    };
  }
}
