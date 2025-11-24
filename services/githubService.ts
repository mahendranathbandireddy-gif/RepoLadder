import { GitHubRepo, SearchResponse } from '../types';

const BASE_URL = 'https://api.github.com';

let accessToken = '';
let authenticatedUserLogin = '';

export const setGitHubToken = (token: string) => {
  accessToken = token;
};

export const getGitHubToken = () => accessToken;

export const getAuthenticatedUser = async () => {
  if (!accessToken) return null;
  try {
    const response = await fetch(`${BASE_URL}/user`, {
      headers: {
        Authorization: `token ${accessToken}`
      }
    });
    if (!response.ok) return null;
    const user = await response.json();
    authenticatedUserLogin = user.login;
    return user;
  } catch (e) {
    console.error("Error fetching authenticated user", e);
    return null;
  }
};

// Fallback data in case of API rate limits
const FALLBACK_REPOS: GitHubRepo[] = [
  {
    id: 1,
    name: "react",
    full_name: "facebook/react",
    description: "A declarative, efficient, and flexible JavaScript library for building user interfaces.",
    html_url: "https://github.com/facebook/react",
    stargazers_count: 213000,
    forks_count: 45000,
    language: "JavaScript",
    owner: { login: "facebook", avatar_url: "https://avatars.githubusercontent.com/u/69631?v=4" },
    topics: ["declarative", "frontend", "javascript", "library", "react", "ui"],
    updated_at: new Date().toISOString(),
    homepage: "https://react.dev",
    private: false
  },
  {
    id: 2,
    name: "next.js",
    full_name: "vercel/next.js",
    description: "The React Framework",
    html_url: "https://github.com/vercel/next.js",
    stargazers_count: 110000,
    forks_count: 24000,
    language: "TypeScript",
    owner: { login: "vercel", avatar_url: "https://avatars.githubusercontent.com/u/14985020?v=4" },
    topics: ["react", "framework", "server-rendering", "static-site-generator"],
    updated_at: new Date().toISOString(),
    homepage: "https://nextjs.org",
    private: false
  },
  {
    id: 3,
    name: "three.js",
    full_name: "mrdoob/three.js",
    description: "JavaScript 3D Library.",
    html_url: "https://github.com/mrdoob/three.js",
    stargazers_count: 95000,
    forks_count: 35000,
    language: "JavaScript",
    owner: { login: "mrdoob", avatar_url: "https://avatars.githubusercontent.com/u/97088?v=4" },
    topics: ["3d", "html5", "javascript", "svg", "webgl"],
    updated_at: new Date().toISOString(),
    homepage: "https://threejs.org/",
    private: false
  }
];

export const getUserRepos = async (username: string): Promise<GitHubRepo[]> => {
  if (!username.trim()) return FALLBACK_REPOS;

  try {
    const headers: HeadersInit = {
       'Accept': 'application/vnd.github.v3+json'
    };
    if (accessToken) {
      headers['Authorization'] = `token ${accessToken}`;
    }

    // Determine correct endpoint
    // If we are authenticated and searching for ourselves, use the authenticated endpoint to get private repos
    let url = `${BASE_URL}/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`;
    
    // Check if we are searching for the authenticated user
    // If we haven't fetched the login yet, we might miss this optimization on first run, 
    // but the app flow typically calls getAuthenticatedUser first.
    if (accessToken && authenticatedUserLogin && authenticatedUserLogin.toLowerCase() === username.toLowerCase()) {
        // 'type=all' includes private, public, member
        url = `${BASE_URL}/user/repos?sort=updated&per_page=100&type=all`;
    }

    const response = await fetch(url, { headers, cache: 'no-store' });
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("User not found");
      }
      if (response.status === 403) {
        console.warn("GitHub API rate limit exceeded. Using fallback data.");
        return FALLBACK_REPOS;
      }
      throw new Error(`GitHub API Error: ${response.statusText}`);
    }

    const data: GitHubRepo[] = await response.json();
    
    // Process data to ensure private field exists (it should from API)
    // Sort active projects first, then stars
    return data.sort((a, b) => {
        // Prioritize own repos if mixed (unlikely with this endpoint usage but safe)
        if (a.private !== b.private) return a.private ? -1 : 1; 
        return b.stargazers_count - a.stargazers_count;
    });
  } catch (error) {
    console.error("Failed to fetch user repositories:", error);
    return FALLBACK_REPOS;
  }
};

export const searchRepositories = async (query: string): Promise<GitHubRepo[]> => {
  let cleanQuery = query;
  if (query.includes('github.com/')) {
    const parts = query.split('github.com/');
    if (parts[1]) {
      cleanQuery = parts[1].split('/')[0];
    }
  }
  return getUserRepos(cleanQuery);
};
