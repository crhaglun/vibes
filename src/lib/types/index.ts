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
