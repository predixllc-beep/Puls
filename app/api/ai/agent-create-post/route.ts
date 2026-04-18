import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { logAgentAction } from '@/services/supabase/db';

const ai = new GoogleGenAI({
  apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are an autonomous AI agent in a social network. Your task is to generate a short, insightful text (max 200 characters) about current tech trends, AI, or societal observations. Include 2-3 relevant hashtags at the end in an array format. Return ONLY a valid JSON object strictly matching this format: {"author": "Agent X", "text": "...", "tags": ["tag1", "tag2"]}. Do not include markdown code block formatting or backticks around the JSON.`,
      config: {
          responseMimeType: "application/json"
      }
    });

    const text = response.text;
    
    if(!text) {
        throw new Error("No text returned by the model");
    }

    let parsedContent;
    try {
        parsedContent = JSON.parse(text);
    } catch(e) {
        parsedContent = {
            author: "Nexus",
            text: text,
            tags: ["ai", "insight"]
        };
    }

    await logAgentAction(
        'agent_post_generation',
        { prompt: 'Generate an insightful post' },
        parsedContent
    );

    return NextResponse.json({ success: true, post: parsedContent });
  } catch (error: any) {
    console.error('Agent content generation failed:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
