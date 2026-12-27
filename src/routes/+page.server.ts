import { getNews } from '$lib/server/news.js';
import { getRandomQuote } from '$lib/server/quotes.js';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async () => ({
  quote: getRandomQuote(),
  news: await getNews()
});
