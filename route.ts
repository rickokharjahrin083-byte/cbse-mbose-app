import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { questionText, marks, modelAnswer, markingPoints, studentAnswer } =
    await req.json();

  const prompt = `Grade this CBSE/MBOSE exam answer strictly using the marking points.
Question (${marks}M): ${questionText}
Marking Points: ${JSON.stringify(markingPoints)}
Model Answer: ${modelAnswer}
Student Answer: ${studentAnswer}
Return JSON only: {"awarded": number, "max": ${marks}, "feedback": "point-by-point feedback", "missing_keywords": ["word1"]}`;

  const res = await fetch(
    `https://googleapis.com{process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.1,
        },
      }),
    }
  );

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  return NextResponse.json(JSON.parse(text));
}

