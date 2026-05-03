import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

interface BuildInput {
  task: string;
  audience: string;
  format: string;
  tone: string;
  requirements: string;
  targetModel?: string;
}

interface GeneratedResult {
  prompt: string;
  model: string;
  modelReason: string;
  improvements: string[];
}

function buildDemoResponse(input: BuildInput): GeneratedResult {
  const taskSnippet = input.task.slice(0, 60);
  const model = input.targetModel && input.targetModel !== "Any AI" ? input.targetModel : "Claude";
  return {
    prompt: `### Role\nAct as an expert professional specializing in the domain of: ${taskSnippet}${input.task.length > 60 ? "…" : ""}.\n\n### Goal\n${input.task}\n\n### Context\n${input.audience ? `Target audience: ${input.audience}.` : "General professional audience."} Ensure all output is tailored specifically to their needs and knowledge level.\n\n### Output Format\n${input.format || "Provide a comprehensive, well-structured response with clear sections, practical examples, and actionable takeaways."}\n\n### Requirements\n- Tone: ${input.tone || "Professional and authoritative"}\n- Be specific, actionable, and avoid generic filler\n- Include real-world examples where relevant\n- ${input.requirements || "Focus on quality and clarity over length"}\n- Do not repeat instructions; deliver results directly`,
    model,
    modelReason: model !== "Claude" ? `Optimized for ${model}'s strengths` : "Excels at structured, nuanced long-form outputs",
    improvements: [
      "Defined expert role for precise context framing",
      `Tailored output for: ${input.audience ? input.audience.slice(0, 35) : "target audience"}`,
      `Set ${input.tone || "professional"} tone and style`,
      "Added format & quality constraints for consistency",
    ],
  };
}

export async function POST(req: NextRequest) {
  let input: BuildInput;

  try {
    input = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return NextResponse.json(buildDemoResponse(input));
  }

  try {
    const client = new Anthropic({ apiKey });

    const userMessage = [
      `Task / Goal: ${input.task}`,
      `Target Audience: ${input.audience || "Not specified — use general professional audience"}`,
      `Desired Output Format: ${input.format || "Not specified — choose the most suitable format"}`,
      `Tone and Style: ${input.tone || "Professional"}`,
      `Additional Requirements / Constraints: ${input.requirements || "None"}`,
    ].join("\n");

    const targetModelNote =
      input.targetModel && input.targetModel !== "Any AI"
        ? `\n\nThe user has chosen to use this prompt with ${input.targetModel}. Tailor the prompt specifically for ${input.targetModel}'s strengths, style, and conventions. Set the "model" field in your JSON response to "${input.targetModel}".`
        : "";

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1200,
      system: `You are a world-class prompt engineer. Your task is to transform a user's rough inputs into a perfectly structured, highly effective AI prompt.

Return ONLY a valid JSON object — no markdown fences, no extra text. Use this exact shape:
{
  "prompt": "<complete optimized prompt using ### headers: Role, Goal, Context, Output Format, Requirements>",
  "model": "<one of: Claude | ChatGPT | Gemini | Llama | Any AI>",
  "modelReason": "<max 12 words explaining why this model is best>",
  "improvements": ["<improvement 1>", "<improvement 2>", "<improvement 3>", "<improvement 4>"]
}

Guidelines for the prompt:
- Use ### Role, ### Goal, ### Context, ### Output Format, ### Requirements as section headers
- Be highly specific — no vague language
- Include concrete constraints and examples where helpful
- Use the exact tone and format the user requested${targetModelNote}`,
      messages: [{ role: "user", content: userMessage }],
    });

    const content = message.content[0];
    if (content.type !== "text") throw new Error("Unexpected content type");

    // Extract JSON (handle potential surrounding text)
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found in response");

    const result: GeneratedResult = JSON.parse(jsonMatch[0]);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Generate API error:", err);
    return NextResponse.json(buildDemoResponse(input));
  }
}
