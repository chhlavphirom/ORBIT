
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  Newspaper,
  RefreshCw,
  ExternalLink,
  Clock,
  Globe,
  AlertCircle,
  Search,
  X,
} from "lucide-react";

interface NewsArticle {
  title: string;
  description: string;
  content?: string;
  url: string;
  image?: string;
  publishedAt: string;
  source: {
    name: string;
    url?: string;
  };
}

interface NewsResponse {
  totalArticles: number;
  articles: NewsArticle[];
  error?: string;
}

const categories = [
  { label: "General", value: "general" },
  { label: "World", value: "world" },
  { label: "Nation", value: "nation" },
  { label: "Business", value: "business" },
  { label: "Technology", value: "technology" },
  { label: "Entertainment", value: "entertainment" },
  { label: "Sports", value: "sports" },
  { label: "Science", value: "science" },
  { label: "Health", value: "health" },
];

const trendingTopics = [
  "AI & Technology",
  "World Politics",
  "Global Economy",
  "Climate Change",
  "Conflict & Security",
  "Cambodia",
];

function formatDate(date: string) {
  return new Date(date).toLocaleString();
}

export default function GlobalNewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [category, setCategory] = useState("general");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [sortBy, setSortBy] = useState<"latest" | "relevance">("latest");

  const sortedArticles = [...articles].sort((a, b) => {
  if (sortBy === "latest") {
    return (
      new Date(b.publishedAt).getTime() -
      new Date(a.publishedAt).getTime()
    );
  }

  return 0;
});

useEffect(() => {
  if (!selectedArticle) return;

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      setSelectedArticle(null);
    }
  };

  document.body.style.overflow = "hidden";

  window.addEventListener("keydown", handleKeyDown);

  return () => {
    document.body.style.overflow = "";
    window.removeEventListener("keydown", handleKeyDown);
  };
}, [selectedArticle]);

  const fetchNews = useCallback(
    async (selectedCategory: string, query: string = "") => {
      setRefreshing(true);
      setError("");

      try {
        const url = query.trim()
          ? `/api/news?q=${encodeURIComponent(query.trim())}`
          : `/api/news?category=${selectedCategory}`;

        const response = await fetch(url);
        const data: NewsResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to load news.");
        }

        const uniqueArticles = (data.articles || []).filter((article, index, self) => {
  const normalizedTitle = article.title
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return (
    index ===
    self.findIndex((item) => {
      const otherTitle = item.title
        .toLowerCase()
        .replace(/[^\w\s]/g, "")
        .replace(/\s+/g, " ")
        .trim();

      return normalizedTitle === otherTitle;
    })
  );
});

setArticles(uniqueArticles);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load news."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchNews(category);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [category, fetchNews]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!searchQuery.trim()) {
      fetchNews(category);
      return;
    }

    fetchNews(category, searchQuery.trim());
  };

  const clearSearch = () => {
    setSearchQuery("");
    fetchNews(category);
  };

  const handleCategoryChange = (newCategory: string) => {
    setCategory(newCategory);
    setSearchQuery("");
  };

  return (
    <main className="orbit-news-page">
      {/* Header */}
      <header className="orbit-news-header">
        <div className="orbit-news-title">
          <div className="orbit-news-icon">
            <Newspaper size={22} />
          </div>
          <div>
            <h1>Global News</h1>
            <p>Worldwide headlines and latest reports</p>
          </div>
        </div>

        <button
          className="orbit-news-refresh"
          onClick={() => fetchNews(category, searchQuery)}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "orbit-news-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      {/* Overview */}
      <section className="orbit-news-overview">
        <div className="orbit-news-overview-card">
          <Globe size={18} />
          <div>
            <span>News Feed</span>
            <strong>Global Coverage</strong>
          </div>
        </div>

        <div className="orbit-news-overview-card">
          <Newspaper size={18} />
          <div>
            <span>Articles Loaded</span>
            <strong>{articles.length}</strong>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="orbit-news-category-section">
        <span className="orbit-news-category-label">CATEGORIES</span>

        <div className="orbit-news-categories">
          {categories.map((item) => (
            <button
              key={item.value}
              className={`orbit-news-category-button ${
                category === item.value ? "active" : ""
              }`}
              onClick={() => handleCategoryChange(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* Trending Topics */}
<section className="orbit-news-trending-section">
  <span className="orbit-news-trending-label">TRENDING TOPICS</span>

  <div className="orbit-news-trending-list">
    {trendingTopics.map((topic) => (
      <button
        key={topic}
        className="orbit-news-trending-button"
        onClick={() => {
          setSearchQuery(topic);
          fetchNews(category, topic);
        }}
      >
        {topic}
      </button>
    ))}
  </div>
</section>

      {/* News Sorting */}
<section className="orbit-news-sort-section">
  <span className="orbit-news-sort-label">SORT BY</span>

  <div className="orbit-news-sort-buttons">
    <button
      className={sortBy === "latest" ? "active" : ""}
      onClick={() => setSortBy("latest")}
    >
      Latest
    </button>

    <button
      className={sortBy === "relevance" ? "active" : ""}
      onClick={() => setSortBy("relevance")}
    >
      Relevance
    </button>
  </div>
</section>

      {/* Search */}
      <section className="orbit-news-search-section">
        <form className="orbit-news-search" onSubmit={handleSearch}>
          <Search size={18} className="orbit-news-search-icon" />

          <input
            type="text"
            placeholder="Search global news..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          {searchQuery && (
            <button
              type="button"
              className="orbit-news-search-clear"
              onClick={clearSearch}
              title="Clear search"
            >
              <X size={17} />
            </button>
          )}

          <button
            type="submit"
            className="orbit-news-search-button"
            disabled={refreshing}
          >
            <Search size={16} />
            Search
          </button>
        </form>
      </section>

      {/* Error */}
      {error && (
        <div className="orbit-news-error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => fetchNews(category, searchQuery)}>
            Try again
          </button>
        </div>
      )}

      {/* News Content */}
      {loading ? (
        <div className="orbit-news-loading">
          <RefreshCw size={22} className="orbit-news-spinning" />
          <span>Loading global news...</span>
        </div>
      ) : articles.length === 0 && !error ? (
        <div className="orbit-news-empty">
          <Newspaper size={32} />
          <h3>No articles found</h3>
          <p>Try another category or search term.</p>
        </div>
      ) : (
        <section className="orbit-news-grid">
          {sortedArticles.map((article, index) => (
            <article
              className="orbit-news-card"
              key={`${article.url}-${index}`}
            >
              {/* Image */}
              <div className="orbit-news-image-wrapper">
                {article.image ? (
                  <Image
                    src={article.image}
                    alt={article.title}
                    width={600}
                    height={338}
                    unoptimized
                    className="orbit-news-image"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="orbit-news-image-placeholder">
                    <Newspaper size={28} />
                  </div>
                )}

                <span className="orbit-news-card-category">
                  {searchQuery.trim()
                    ? "SEARCH"
                    : category.toUpperCase()}
                </span>
              </div>

              {/* Article content */}
              <div className="orbit-news-card-content">
                <div className="orbit-news-source">
                  {article.source?.name || "News Source"}
                </div>

                <h2>
                <button
                    type="button"
                    className="orbit-news-title-link"
                    onClick={() => setSelectedArticle(article)}
                >
                    {article.title}
                </button>
                </h2>

                <p className="orbit-news-description">
                  {article.description || "No description available."}
                </p>

                <div className="orbit-news-card-footer">
                  <span className="orbit-news-date">
                    <Clock size={13} />
                    {formatDate(article.publishedAt)}
                  </span>

                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="orbit-news-read-link"
                  >
                    Read article
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

{/* News Preview Popup */}
{selectedArticle && (
  <div className="orbit-news-modal-overlay" onClick={() => setSelectedArticle(null)}>
    <div
      className="orbit-news-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className="orbit-news-modal-close"
        onClick={() => setSelectedArticle(null)}
      >
        ×
      </button>

      {selectedArticle.image && (
        <div className="orbit-news-modal-image">
          <Image
            src={selectedArticle.image}
            alt={selectedArticle.title}
            width={900}
            height={500}
            unoptimized
          />
        </div>
      )}

      <div className="orbit-news-modal-content">
        <span className="orbit-news-modal-source">
          {selectedArticle.source?.name || "News Source"}
        </span>

        <h2>{selectedArticle.title}</h2>

        <p className="orbit-news-modal-date">
          <Clock size={14} />
          {formatDate(selectedArticle.publishedAt)}
        </p>

        <p className="orbit-news-modal-description">
          {selectedArticle.description || "No description available."}
        </p>

        <a
          href={selectedArticle.url}
          target="_blank"
          rel="noopener noreferrer"
          className="orbit-news-modal-read"
        >
          Read Original Article
          <ExternalLink size={16} />
        </a>
      </div>
    </div>
  </div>
)}
      {/* Footer */}
      <footer className="orbit-news-footer">
        <span>ORBIT WORLD INTELLIGENCE</span>
        <span>News provided by GNews</span>
      </footer>
    </main>
  );
}

