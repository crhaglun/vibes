/** All tunable parameters in one place */
export const config = {
  /** How long to keep things in memory on the server, in milliseconds */
  cache: {
    quoteTtl: 5 * 60 * 1000,
    feedTtl: 24 * 60 * 60 * 1000,
    newsSelectionTtl: 5 * 60 * 1000
  },

  news: {
    /** Maximum articles to use from each feed */
    articlesPerFeed: 10,

    /** Pick randomly among this many of the newest articles */
    newestArticles: 30,

    /** Number of articles to show, each from a different source */
    selectionSize: 3,

    /** Give up on slow feeds after this many milliseconds */
    feedTimeout: 5000,

    /** Number of characters to show before truncating */
    snippetLength: 150
  },

  games: {
    /** Time zone that decides when a new day, and thereby a new puzzle, begins */
    timeZone: 'Europe/Stockholm'
  }
};
