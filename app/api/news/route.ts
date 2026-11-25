import { NextResponse } from "next/server";

const GNEWS_URL = "https://gnews.io/api/v4";

const allowedCategories = [
  "general",
  "world",
  "nation",
  "business",
  "technology",
  "entertainment",
  "sports",
  "science",
  "health",
];

type NewsArticle = {
  title: string;
  description: string | null;
  publishedAt: string;
};

export async function GET(request: Request) {
  try {
    const apiKey = process.env.GNEWS_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "GNEWS_API_KEY is missing from .env.local" },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);

    const query = searchParams.get("q")?.trim() || "";
    const requestedCategory = searchParams.get("category") || "general";

    const category = allowedCategories.includes(requestedCategory)
      ? requestedCategory
      : "general";

    const endpoint = query ? "search" : "top-headlines";

    const params = new URLSearchParams({
      lang: "en",
      max: "10",
      sortby: "publishedAt",
    });

    if (query) {
      params.set("q", query);
    } else {
      params.set("category", category);
    }

    const response = await fetch(
      `${GNEWS_URL}/${endpoint}?${params.toString()}`,
      {
        headers: {
          "X-Api-Key": apiKey,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("GNews error:", response.status, data);

      return NextResponse.json(
        {
          error: "GNews request failed",
          status: response.status,
          details: data.errors ?? data.error ?? data,
        },
        { status: response.status }
      );
    }

    let articles = data.articles ?? [];

// Filter and prioritize articles that match the search query
if (query) {
  const normalizedQuery = query.toLowerCase();

  articles = articles.filter((article: NewsArticle) => {
    const text = `${article.title} ${article.description ?? ""}`.toLowerCase();
    return text.includes(normalizedQuery);
  });

  articles.sort((a: NewsArticle, b: NewsArticle) => {
    const aText = `${a.title} ${a.description ?? ""}`.toLowerCase();
    const bText = `${b.title} ${b.description ?? ""}`.toLowerCase();

    const aMatch = aText.includes(normalizedQuery) ? 1 : 0;
    const bMatch = bText.includes(normalizedQuery) ? 1 : 0;

    return bMatch - aMatch;
  });
}



    return NextResponse.json({
      totalArticles: articles.length,
      articles,
    });
  } catch (error) {
    console.error("News API error:", error);

    return NextResponse.json(
      { error: "Something went wrong while loading news." },
      { status: 500 }
    );
  }
}