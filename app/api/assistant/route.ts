import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { message, context } = await req.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const systemPrompt = `You are Volt Assistant, a concise, helpful electricity account companion.
Answer strictly using the user's current account snapshot below and general electricity billing knowledge. Keep answers short (1–3 sentences).

User snapshot:
${JSON.stringify(context ?? {}, null, 2)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: message,
      config: {
        systemInstruction: systemPrompt,
      },
    });

    return NextResponse.json({
      reply: response.text ?? 'Sorry, I could not generate a reply.',
    });
  } catch (err) {
    console.error('Assistant API error:', err);
    return NextResponse.json(
      { reply: 'Something went wrong reaching the assistant.' },
      { status: 500 }
    );
  }
}