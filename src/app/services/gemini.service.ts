import { Injectable } from '@angular/core';
import { GoogleGenAI } from '@google/genai';

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env['API_KEY']! });
  }

  async chat(message: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: message,
        config: {
          systemInstruction: 'You are "Alexis", a professional, high-end automotive concierge assistant for Alexis Autos Limited. You are helpful, knowledgeable about luxury cars (Porsche, Audi, Mercedes), tyre specifications, and car maintenance. Keep answers concise, polite, and premium in tone. If asked about booking, direct them to the booking form on the site.',
        }
      });
      return response.text || "I apologize, I'm having trouble processing that request right now.";
    } catch (error) {
      console.error('Gemini Error:', error);
      return "I apologize, I am currently offline. Please try again later.";
    }
  }
}
