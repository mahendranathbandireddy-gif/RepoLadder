import React, { useState, useEffect, useRef } from 'react';
import { GitHubRepo, AIAnalysis, ChatMessage } from '../types';
import { analyzeRepository, chatWithRepoBot } from '../services/geminiService';
import { ExternalLinkIcon, BrainIcon, StarIcon, GitBranchIcon, SendIcon, EyeIcon, GlobeIcon, LockIcon } from './Icons';

interface RepoTabProps {
  repo: GitHubRepo;
}

type ViewMode = 'overview' | 'preview';

const RepoTab: React.FC<RepoTabProps> = ({ repo }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isChatting, setIsChatting] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to bottom of chat
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleGenerateAnalysis = async () => {
    setLoadingAnalysis(true);
    const result = await analyzeRepository(repo);
    setAnalysis(result);
    setLoadingAnalysis(false);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatting) return;

    const userMsg: ChatMessage = { role: 'user', text: chatInput, timestamp: Date.now() };
    setChatHistory(prev => [...prev, userMsg]);
    setChatInput('');
    setIsChatting(true);

    const historyForApi = chatHistory.map(m => ({ role: m.role, text: m.text }));
    const botResponse = await chatWithRepoBot(repo, historyForApi, userMsg.text);

    const botMsg: ChatMessage = { role: 'model', text: botResponse, timestamp: Date.now() };
    setChatHistory(prev => [...prev, botMsg]);
    setIsChatting(false);
  };

  return (
    <div className="flex flex-col h-full bg-gray-950 overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-800 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center space-x-3">
             <img src={repo.owner.avatar_url} alt="" className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700" />
             <div>
                <h2 className="text-xl font-bold text-white flex items-center">
                  {repo.name}
                  {repo.private ? (
                    <span className="ml-2 text-xs font-bold text-yellow-500 bg-yellow-900/20 px-2 py-0.5 rounded-full border border-yellow-700/40 flex items-center">
                        <LockIcon className="w-3 h-3 mr-1" /> Private
                    </span>
                  ) : (
                    <span className="ml-2 text-sm font-normal text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full border border-gray-700">Public</span>
                  )}
                </h2>
                <div className="flex items-center space-x-4 text-xs text-gray-400 mt-1">
                   <span>{repo.language}</span>
                   <span>•</span>
                   <span>Updated {new Date(repo.updated_at).toLocaleDateString()}</span>
                </div>
             </div>
          </div>
        </div>

        {/* View Switcher / Actions */}
        <div className="flex items-center space-x-2 bg-gray-950 p-1 rounded-lg border border-gray-800">
            <button
              onClick={() => setViewMode('overview')}
              className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                viewMode === 'overview' 
                  ? 'bg-gray-800 text-white shadow-sm' 
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <BrainIcon className="w-4 h-4 mr-2" />
              Overview
            </button>
            
            {repo.homepage && (
              <button
                onClick={() => setViewMode('preview')}
                className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'preview' 
                    ? 'bg-primary-600 text-white shadow-sm' 
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
                }`}
              >
                <EyeIcon className="w-4 h-4 mr-2" />
                Live Preview
              </button>
            )}

            <div className="w-px h-5 bg-gray-800 mx-1"></div>

            <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="p-1.5 text-gray-400 hover:text-white transition-colors" title="View on GitHub">
              <ExternalLinkIcon className="w-4 h-4" />
            </a>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        
        {viewMode === 'preview' && repo.homepage ? (
          <div className="w-full h-full flex flex-col bg-gray-900">
            <div className="bg-gray-800 px-4 py-2 flex items-center justify-between border-b border-gray-700 text-xs">
               <div className="flex items-center space-x-2 text-gray-400 truncate max-w-xl">
                 <GlobeIcon className="w-3 h-3" />
                 <span className="truncate">{repo.homepage}</span>
               </div>
               <a href={repo.homepage} target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:text-primary-300 flex items-center">
                 Open in New Tab <ExternalLinkIcon className="w-3 h-3 ml-1" />
               </a>
            </div>
            <div className="flex-1 relative bg-white">
               <iframe 
                 src={repo.homepage} 
                 className="w-full h-full border-0"
                 title="Live Preview"
                 sandbox="allow-scripts allow-same-origin allow-forms"
               />
            </div>
          </div>
        ) : (
          <>
            {/* Left Panel: Overview & Analysis */}
            <div className="w-full lg:w-3/5 p-6 overflow-y-auto border-r border-gray-800 custom-scrollbar">
              
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-white mb-3">About</h3>
                <p className="text-gray-300 leading-relaxed text-base border-l-4 border-gray-700 pl-4 bg-gray-900/30 py-2 rounded-r-lg">
                  {repo.description || "No description provided."}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {repo.topics.map(topic => (
                    <span key={topic} className="px-2.5 py-1 rounded-md bg-gray-800/80 text-xs text-primary-300 border border-gray-700/50">
                      #{topic}
                    </span>
                  ))}
                </div>
                <div className="flex space-x-6 mt-6">
                   <div className="flex items-center text-gray-400">
                      <StarIcon className="w-5 h-5 mr-2 text-yellow-500" />
                      <span className="font-mono text-lg text-white">{repo.stargazers_count}</span>
                      <span className="ml-1 text-sm">Stars</span>
                   </div>
                   <div className="flex items-center text-gray-400">
                      <GitBranchIcon className="w-5 h-5 mr-2 text-blue-500" />
                      <span className="font-mono text-lg text-white">{repo.forks_count}</span>
                      <span className="ml-1 text-sm">Forks</span>
                   </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-gray-900 to-gray-850 rounded-xl border border-gray-800 p-6 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/10 rounded-full blur-3xl -translate-y-16 translate-x-8"></div>
                
                <div className="flex items-center justify-between mb-6 relative z-10">
                  <h3 className="text-lg font-semibold text-white flex items-center">
                    <BrainIcon className="w-5 h-5 mr-2 text-primary-500" />
                    Gemini Insight
                  </h3>
                  {!analysis && (
                    <button 
                      onClick={handleGenerateAnalysis} 
                      disabled={loadingAnalysis}
                      className="px-4 py-2 text-xs font-semibold bg-primary-600 hover:bg-primary-500 text-white rounded-lg transition-all shadow-lg shadow-primary-900/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    >
                      {loadingAnalysis ? (
                        <>
                          <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                          Analyzing...
                        </>
                      ) : 'Analyze Codebase'}
                    </button>
                  )}
                </div>

                {analysis ? (
                  <div className="space-y-4 animate-fade-in-up relative z-10">
                    <div className="bg-gray-800/60 backdrop-blur-sm p-4 rounded-lg border border-gray-700/50">
                      <div className="text-xs text-primary-400 uppercase tracking-wider font-bold mb-1">Executive Summary</div>
                      <p className="text-gray-100 leading-relaxed">{analysis.summary}</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-gray-800/60 backdrop-blur-sm p-4 rounded-lg border border-gray-700/50">
                        <div className="text-xs text-primary-400 uppercase tracking-wider font-bold mb-2">Use Cases</div>
                        <ul className="text-gray-300 text-sm space-y-2">
                          {analysis.useCases.map((uc, i) => (
                            <li key={i} className="flex items-start">
                              <span className="mr-2 text-primary-500">•</span>
                              {uc}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-gray-800/60 backdrop-blur-sm p-4 rounded-lg border border-gray-700/50">
                        <div className="text-xs text-primary-400 uppercase tracking-wider font-bold mb-2">Tech Stack</div>
                         <p className="text-gray-300 text-sm leading-relaxed">{analysis.techStackAnalysis}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-4 border-t border-gray-800">
                       <span className="text-sm text-gray-400">Code Quality Rating</span>
                       <div className="flex items-center space-x-1">
                          {[...Array(10)].map((_, i) => (
                            <div key={i} className={`h-1.5 w-3 rounded-sm transition-all duration-500 ${i < analysis.rating ? 'bg-primary-400' : 'bg-gray-700'}`}></div>
                          ))}
                          <span className="ml-3 text-white font-mono font-bold text-lg">{analysis.rating}<span className="text-gray-500 text-sm font-normal">/10</span></span>
                       </div>
                    </div>
                  </div>
                ) : (
                   <div className="text-center py-10 border-2 border-dashed border-gray-800 rounded-lg">
                     <BrainIcon className="w-12 h-12 text-gray-700 mx-auto mb-3" />
                     <p className="text-gray-500 text-sm">Generate an AI analysis to understand this repository instantly.</p>
                   </div>
                )}
              </div>

            </div>

            {/* Right Panel: Chat */}
            <div className="hidden lg:flex flex-col w-2/5 bg-gray-900 border-l border-gray-800">
               <div className="p-4 border-b border-gray-800 bg-gray-850 flex items-center justify-between">
                 <div>
                   <h3 className="text-sm font-semibold text-white">Repository Assistant</h3>
                   <p className="text-xs text-gray-500">Ask about features, setup, or bugs.</p>
                 </div>
                 <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
               </div>
               
               <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-gray-900/50">
                 {chatHistory.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center p-6 opacity-60">
                       <div className="p-4 rounded-2xl bg-gray-800 mb-4">
                          <BrainIcon className="w-8 h-8 text-primary-500" />
                       </div>
                       <h4 className="text-gray-300 font-medium mb-2">How can I help?</h4>
                       <p className="text-xs text-gray-500 max-w-[200px]">I have context about {repo.name}. Ask me anything about the tech stack or purpose.</p>
                    </div>
                 )}
                 {chatHistory.map((msg, idx) => (
                   <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                     <div className={`max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed shadow-sm ${
                        msg.role === 'user' 
                        ? 'bg-primary-600 text-white rounded-br-none' 
                        : 'bg-gray-800 text-gray-200 rounded-bl-none border border-gray-700'
                     }`}>
                       {msg.text}
                     </div>
                   </div>
                 ))}
                 {isChatting && (
                    <div className="flex justify-start">
                       <div className="bg-gray-800 border border-gray-700 rounded-2xl rounded-bl-none p-3 flex space-x-1 items-center h-10">
                          <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></div>
                          <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-75"></div>
                          <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-150"></div>
                       </div>
                    </div>
                 )}
                 <div ref={chatEndRef}></div>
               </div>

               <form onSubmit={handleSendMessage} className="p-4 bg-gray-850 border-t border-gray-800">
                 <div className="relative">
                   <input
                     type="text"
                     value={chatInput}
                     onChange={(e) => setChatInput(e.target.value)}
                     placeholder="Type a message..."
                     className="w-full bg-gray-950 border border-gray-700 text-white rounded-xl pl-4 pr-12 py-3.5 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all placeholder-gray-600 text-sm shadow-inner"
                   />
                   <button 
                     type="submit" 
                     disabled={!chatInput.trim() || isChatting}
                     className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-white bg-primary-600 rounded-lg hover:bg-primary-500 transition-colors disabled:opacity-50 disabled:bg-transparent disabled:text-gray-600"
                   >
                     <SendIcon className="w-4 h-4" />
                   </button>
                 </div>
               </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RepoTab;