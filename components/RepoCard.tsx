import React from 'react';
import { GitHubRepo } from '../types';
import { StarIcon, GitBranchIcon, ExternalLinkIcon, GlobeIcon, LockIcon } from './Icons';

interface RepoCardProps {
  repo: GitHubRepo;
  onOpen: (repo: GitHubRepo) => void;
}

const RepoCard: React.FC<RepoCardProps> = ({ repo, onOpen }) => {
  return (
    <div 
      className="group bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-primary-500/50 hover:bg-gray-850 transition-all duration-300 cursor-pointer flex flex-col h-full shadow-md hover:shadow-primary-900/20 relative overflow-hidden"
      onClick={() => onOpen(repo)}
    >
      <div className="absolute top-0 right-0 p-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-x-2 group-hover:translate-x-0 z-10">
         {repo.homepage && (
            <a 
              href={repo.homepage} 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-1.5 bg-gray-800 text-gray-400 hover:text-white hover:bg-primary-600 rounded-lg transition-colors shadow-lg"
              onClick={(e) => e.stopPropagation()}
              title="Open Website"
            >
              <GlobeIcon className="w-4 h-4" />
            </a>
         )}
         <a 
          href={repo.html_url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="p-1.5 bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors shadow-lg"
          onClick={(e) => e.stopPropagation()}
          title="View on GitHub"
        >
          <ExternalLinkIcon className="w-4 h-4" />
        </a>
      </div>

      <div className="flex items-center space-x-3 mb-4">
        <div className="relative">
            <img 
            src={repo.owner.avatar_url} 
            alt={repo.owner.login} 
            className="w-10 h-10 rounded-full border border-gray-700 shadow-sm"
            />
            {repo.private && (
                <div className="absolute -bottom-1 -right-1 bg-gray-900 rounded-full p-0.5 border border-gray-700">
                    <LockIcon className="w-3 h-3 text-yellow-500" />
                </div>
            )}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-gray-100 group-hover:text-primary-400 truncate transition-colors">
                {repo.name}
            </h3>
            {repo.private && (
                <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-yellow-900/30 text-yellow-500 border border-yellow-700/50">Private</span>
            )}
          </div>
          <p className="text-xs text-gray-500 truncate">{repo.owner.login}</p>
        </div>
      </div>

      <p className="text-gray-400 text-sm mb-6 line-clamp-3 flex-grow leading-relaxed">
        {repo.description || "No description provided."}
      </p>

      <div className="flex items-center justify-between text-xs text-gray-500 mt-auto pt-4 border-t border-gray-800 group-hover:border-gray-700 transition-colors">
        <div className="flex space-x-4">
          <span className="flex items-center space-x-1.5 hover:text-yellow-500 transition-colors">
            <StarIcon className="w-3.5 h-3.5" />
            <span>{repo.stargazers_count > 1000 ? (repo.stargazers_count / 1000).toFixed(1) + 'k' : repo.stargazers_count}</span>
          </span>
          <span className="flex items-center space-x-1.5 hover:text-blue-400 transition-colors">
            <GitBranchIcon className="w-3.5 h-3.5" />
            <span>{repo.forks_count > 1000 ? (repo.forks_count / 1000).toFixed(1) + 'k' : repo.forks_count}</span>
          </span>
        </div>
        {repo.language && (
          <span className="flex items-center space-x-1.5 px-2 py-1 bg-gray-800 rounded-full border border-gray-700">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-500"></span>
            <span className="font-medium text-gray-300">{repo.language}</span>
          </span>
        )}
      </div>
    </div>
  );
};

export default RepoCard;