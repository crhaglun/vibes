import Parser from 'rss-parser';
import { config } from '$lib/data/config.js';
import { feeds } from '$lib/data/feeds.js';
import type { NewsItem } from '$lib/types/index.js';
import { cached } from './cache.js';
import { shuffle } from './shuffle.js';

const parser = new Parser({ timeout: config.news.feedTimeout });
const feedCache = new Map<string, { items: NewsItem[]; expires: number }>();

/** A few random recent articles, all from different sources */
export const getNews = cached(config.cache.newsSelectionTtl, async () => {
  const articles = (await Promise.all(feeds.map(fetchFeed)))
    .flat()
    .sort((a, b) => Date.parse(b.pubDate) - Date.parse(a.pubDate))
    .slice(0, config.news.newestArticles);

  const seen = new Set<string>();
  return shuffle(articles)
    .filter(({ source, title }) => {
      if (seen.has(source) || seen.has(title)) return false;
      seen.add(source).add(title);
      return true;
    })
    .slice(0, config.news.selectionSize);
});

/** Only successful results are cached, so a failing feed is retried for the next selection. */
async function fetchFeed({ url, name }: (typeof feeds)[number]): Promise<NewsItem[]> {
  const previous = feedCache.get(url);
  if (previous && Date.now() < previous.expires) return previous.items;

  try {
    const feed = await parser.parseURL(url);
    const items = feed.items.slice(0, config.news.articlesPerFeed).map((item) => ({
      title: item.title || 'Untitled',
      link: item.link || '#',
      pubDate: item.pubDate || new Date().toISOString(),
      source: name,
      contentSnippet: item.contentSnippet || item.content || ''
    }));
    feedCache.set(url, { items, expires: Date.now() + config.cache.feedTtl });
    return items;
  } catch (error) {
    console.error(`[News] Failed to fetch ${name}:`, error);
    return previous?.items ?? [];
  }
}
