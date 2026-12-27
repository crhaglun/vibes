export interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  contentSnippet: string;
}

export interface Quote {
  text: string;
  author?: string;
}

export interface Weather {
  location: string;
  temperature: number;
  description: string;
  icon: string;
}

/** Broken rules in a game */
export interface Violations {
  /** Indexes of all cells involved */
  cells: Set<number>;
  /** One human-readable explanation per broken rule */
  messages: string[];
}
