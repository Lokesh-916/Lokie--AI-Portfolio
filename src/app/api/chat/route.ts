import { findProjectNotes } from "./projects";
import Groq from "groq-sdk";
import { SYSTEM_PROMPT, CLASSIFIER_PROMPT, OUT_OF_SCOPE_REPLY, FEATURED_PROJECTS } from "./prompt";
import { isRateLimited } from "./rate-limit";
import { REPLACE_MARKER } from "@/lib/chat-stream";
import { OFFERED } from "@/content/suggestions";

interface Message {
  role: string;
  content: string;
}

export const maxDuration = 30;

// Each model has its own free daily quota on Groq, so the fallback also covers a spent quota
const CHAT_MODELS = ["openai/gpt-oss-120b", "qwen/qwen3.8-27b"];
const CLASSIFIER_MODEL = "openai/gpt-oss-20b";
const CLASSIFIER_TIMEOUT_MS = 4000;
const EMPTY_REPLY = "Sorry, I blanked out for a second there. Could you ask that again?";
const UNAVAILABLE = "The chat is unavailable right now. Please try again in a bit.";

const MAX_HISTORY = 12;
const MAX_MESSAGE_CHARS = 1000;

// Keep only user/assistant turns so clients can't inject their own system messages
function sanitizeMessages(messages: Message[]) {
  return messages
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string"
    )
    .slice(-MAX_HISTORY)
    .map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content.slice(0, MAX_MESSAGE_CHARS),
    }));
}

// Ask a small, fast model whether the latest question is about Lokesh.
// Fails open so a classifier outage doesn't take the chat down; the system prompt still applies.
async function isInScope(groq: Groq, messages: Message[]) {
  const latest = messages[messages.length - 1];
  const previous = messages.slice(-3, -1);
  const context = previous.map((m) => `${m.role}: ${m.content}`).join("\n");

  try {
    const result = await groq.chat.completions.create({
      model: CLASSIFIER_MODEL,
      temperature: 0,
      // Reasoning tokens count towards this, so a tight cap would leave no room for the verdict
      max_completion_tokens: 400,
      messages: [
        { role: "system", content: CLASSIFIER_PROMPT },
        {
          role: "user",
          content: `Recent conversation:\n${context || "(none)"}\n\nLatest visitor message:\n${latest.content}`,
        },
      ],
    }, { timeout: CLASSIFIER_TIMEOUT_MS, maxRetries: 0 });
    const verdict = result.choices?.[0]?.message?.content?.trim().toUpperCase() || "";
    return !verdict.startsWith("OUT");
  } catch (error) {
    console.error("Topic filter unavailable:", error);
    return true;
  }
}

function pickFeaturedProjects(count = 3) {
  const pool = [...FEATURED_PROJECTS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

function textResponse(text: string) {
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

function jsonResponse(body: object, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(req: Request) {
  try {
    const visitor = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    if (isRateLimited(visitor)) {
      return jsonResponse({ error: "You're sending messages quickly. Give me a minute and try again." }, 429);
    }

    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: "Invalid messages format. Expected an array." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      console.error("GROQ_API_KEY is not configured");
      return jsonResponse({ error: UNAVAILABLE }, 500);
    }

    const groq = new Groq({ apiKey });

    const cleanMessages = sanitizeMessages(messages);
    if (cleanMessages.length === 0 || cleanMessages[cleanMessages.length - 1].role !== "user") {
      return jsonResponse({ error: "The last message must be from the user." }, 400);
    }

    // A question the site itself offers is always welcome
    if (!OFFERED.has(cleanMessages[cleanMessages.length - 1].content.trim()) && !(await isInScope(groq, cleanMessages))) {
      return textResponse(OUT_OF_SCOPE_REPLY);
    }

    // Add system prompt to the beginning of messages
    const systemPrompt = {
      ...SYSTEM_PROMPT,
      content: `${SYSTEM_PROMPT.content}\n## Featured projects for this reply\n\n${pickFeaturedProjects().join(", ")}\n${findProjectNotes(cleanMessages)}`,
    };
    const messagesWithSystem = [systemPrompt, ...cleanMessages];

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        let sent = "";

        // Try each model in turn; fall back if one errors or finishes without any text
        for (const model of CHAT_MODELS) {
          try {
            const completion = await groq.chat.completions.create({
              model,
              messages: messagesWithSystem,
              stream: true,
            });

            for await (const chunk of completion) {
              const text = chunk.choices?.[0]?.delta?.content;
              if (!text) continue;

              // The portfolio bot never needs to output code, so treat a code block as a guardrail slip
              if ((sent + text).includes("```")) {
                controller.enqueue(encoder.encode(REPLACE_MARKER + OUT_OF_SCOPE_REPLY));
                controller.close();
                return;
              }

              sent += text;
              controller.enqueue(encoder.encode(text));
            }
          } catch (error) {
            console.error(`Chat model ${model} failed:`, error);
            // Text has already reached the visitor, so a retry would duplicate it
            if (sent) {
              controller.error(error);
              return;
            }
          }

          if (sent) break;
        }

        if (!sent) {
          controller.enqueue(encoder.encode(EMPTY_REPLY));
        }
        controller.close();
      },
    });

    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" },
    });
  } catch (error) {
    console.error("Chat request failed:", error);
    return jsonResponse({ error: UNAVAILABLE }, 500);
  }
}
