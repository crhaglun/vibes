import { config } from '$lib/data/config.js';
import { quotes } from '$lib/data/quotes-data.js';
import { cached } from './cache.js';

export const getRandomQuote = cached(config.cache.quoteTtl, () => quotes[Math.floor(Math.random() * quotes.length)]);
