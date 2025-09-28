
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
    return { error: 'ಸಂದೇಶ ಖಾಲಿ ಇರಬಾರದು.' };
  }
  if (!persona || !['Rishi', 'Anu', 'Vikram', 'Meera'].includes(persona)) {
    return { error: 'ಅಮಾನ್ಯ ವ್ಯಕ್ತಿತ್ವವನ್ನು ಆಯ್ಕೆಮಾಡಲಾಗಿದೆ.' };
  }

  try {
    const processedLanguageResult = await processInputLanguage({ userInput });
    if (!processedLanguageResult?.processedInput) {
      console.error('Language processing failed:', processedLanguageResult);
      throw new Error('ಇನ್‌ಪುಟ್ ಭಾಷೆಯನ್ನು ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.');
    }
    
    const emotionResult = await analyzeUserEmotion({ message: processedLanguageResult.processedInput });
    if (!emotionResult?.emotion) {
      console.error('Emotion analysis failed:', emotionResult);
      throw new Error('ಬಳಕೆದಾರರ ಭಾವನೆಯನ್ನು ವಿಶ್ಲೇಷಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.');
    }
    const { emotion } = emotionResult;

    const empatheticResponseResult = await generateEmpatheticResponse({
      userInput: userInput,
      emotionalState: emotion,
      persona: persona,
    });
    if (!empatheticResponseResult?.chatbotResponse) {
      console.error('Response generation failed:', empatheticResponseResult);
      throw new Error('ಒಂದು ಸಹಾನುಭೂತಿಯ ಪ್ರತಿಕ್ರಿಯೆಯನ್ನು ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.');
    }
    
    return {
      chatbotResponse: empatheticResponseResult.chatbotResponse,
      emotion: emotion,
    };
  } catch (e) {
    console.error('AI action error:', e);
    return {
      error: 'ನಿಮ್ಮ ಸ್ನೇಹಿತ ಸದ್ಯಕ್ಕೆ ಲಭ്യമಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    };
  }
}
