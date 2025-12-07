
export interface NewsItem {
  title: string;
  summary: string;
  category: 'Culture' | 'Finance' | 'Tech';
  sourceUrl?: string;
  sourceName?: string;
  timestamp?: string;
  imageUrl?: string;
}

export interface MovieItem {
  title: string;
  year: string;
  type: 'Movie' | 'TV';
  posterUrl?: string; // If null, use placeholder
  description: string;
  imdbRating?: string;
  doubanRating?: string;
  reviewsSummary: string;
}

export interface UserReview {
  id: string; // matches movie title usually, or a unique ID
  rating: number; // 1-5
  comment: string;
  timestamp: number;
  movieDetails: MovieItem; // Snapshot of the item when reviewed
}

export interface InspirationNote {
  id: string;
  content: string;
  timestamp: number;
  tags: string[];
  color: string; // Tailwind bg class
  imageUrl?: string;
}

export type ViewState = 'news' | 'entertainment' | 'inspiration';
