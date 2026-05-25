import { NextRequest, NextResponse } from "next/server";
import openrouter from "@/app/lib/openrouter";

export async function POST(request: NextRequest) {
  try {
    const { articles } = await request.json();

    if (!articles || !Array.isArray(articles)) {
      return new NextResponse("Invalid request body", { status: 400 });
    }

    const summaries = await Promise.all(
      articles.map(async (article: any) => {
        const articleContext = `
Title: ${article.title}
URL: ${article.url}
Tags: ${article.tags ? article.tags.join(", ") : "None"}
Original Summary: ${article.summary || "No summary provided."}
        `.trim();

        const completion = await openrouter.chat.send({
          chatRequest: {
            model: "google/gemini-2.5-flash",
            messages: [
              {
                role: "system",
                content:
                  "You are a summarization assistant for DevSync, a voice-first AI agent. Your task is to summarize the provided article context into a concise, voice-optimized 2-3 sentence digest. End the summary with a specific, personalized action item tied to the developer's tech stack or workflow. Do not use Markdown formatting.",
              },
              { role: "user", content: articleContext },
            ],
          },
        });

        return {
          id: article.id,
          title: article.title,
          url: article.url,
          image: article.image,
          tags: article.tags || [],
          summary: completion.choices[0].message.content,
        };
      }),
    );

    return NextResponse.json({ summaries });
  } catch (error) {
    console.error("Summarization error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
