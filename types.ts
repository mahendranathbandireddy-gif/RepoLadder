export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  owner: {
    login: string;
    avatar_url: string;
  };
  topics: string[];
  updated_at: string;
  homepage: string | null;
  private: boolean;
}

export interface SearchResponse {
  total_count: number;
  items: GitHubRepo[];
}

export interface AIAnalysis {
  summary: string;
  useCases: string[];
  techStackAnalysis: string;
  rating: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}