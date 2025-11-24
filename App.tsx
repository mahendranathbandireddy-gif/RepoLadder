import React, { useState, useEffect } from 'react';
import { GitHubRepo } from './types';
import { getUserRepos, setGitHubToken, getAuthenticatedUser } from './services/githubService';
import RepoCard from './components/RepoCard';
import RepoTab from './components/RepoTab';
import { SearchIcon, LayoutGridIcon, XIcon, GitBranchIcon, HomeIcon, KeyIcon, UserIcon } from './components/Icons';

function App() {
  // Navigation State
  const [activeTabId, setActiveTabId] = useState<'dashboard' | number>('dashboard');
  const [openRepos, setOpenRepos] = useState<GitHubRepo[]>([]);
  
  // Dashboard State
  const [searchQuery, setSearchQuery] = useState('');
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchedUser, setSearchedUser] = useState('mahendranathbandireddy-gif'); // Default

  // Auth State
  const [showTokenDialog, setShowTokenDialog] = useState(false);
  const [tokenInput, setTokenInput] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  useEffect(() => {
    // Check for existing token
    const storedToken = localStorage.getItem('github_token');
    if (storedToken) {
      handleTokenConnect(storedToken, true);
    } else {
      // Initial load - Fetch default if no token
      handleUserFetch('mahendranathbandireddy-gif');
    }
  }, []);

  const handleTokenConnect = async (token: string, isInitial = false) => {
      setGitHubToken(token);
      setLoading(true);
      const user = await getAuthenticatedUser();
      
      if (user) {
          localStorage.setItem('github_token', token);
          setIsAuthenticated(true);
          setCurrentUser(user.login);
          setSearchedUser(user.login);
          setTokenInput('');
          setShowTokenDialog(false);
          await handleUserFetch(user.login);
      } else {
          if (!isInitial) alert("Invalid Token. Please check your permissions.");
          setIsAuthenticated(false);
          setCurrentUser(null);
          if (isInitial) handleUserFetch('mahendranathbandireddy-gif'); // Fallback
          else setLoading(false);
      }
  };

  const onTokenSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      await handleTokenConnect(tokenInput);
  };

  const handleUserFetch = async (username: string) => {
    setLoading(true);
    try {
      const results = await getUserRepos(username);
      setRepos(results);
      setSearchedUser(username);
      setActiveTabId('dashboard');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      handleUserFetch(searchQuery);
    }
  };

  const openRepo = (repo: GitHubRepo) => {
    if (!openRepos.find(r => r.id === repo.id)) {
      setOpenRepos([...openRepos, repo]);
    }
    setActiveTabId(repo.id);
  };

  const closeRepo = (e: React.MouseEvent, repoId: number) => {
    e.stopPropagation();
    const newRepos = openRepos.filter(r => r.id !== repoId);
    setOpenRepos(newRepos);
    if (activeTabId === repoId) {
      setActiveTabId(newRepos.length > 0 ? newRepos[newRepos.length - 1].id : 'dashboard');
    }
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-200 font-sans selection:bg-primary-500/30 selection:text-white overflow-hidden">
      
      {/* Slim Sidebar Navigation */}
      <div className="w-16 flex-shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col items-center py-6 z-20 shadow-xl">
         <div className="mb-8 p-2 bg-gradient-to-br from-primary-600 to-purple-700 rounded-xl shadow-lg shadow-primary-500/20 cursor-pointer hover:scale-105 transition-transform" onClick={() => setActiveTabId('dashboard')}>
            <GitBranchIcon className="text-white w-6 h-6" />
         </div>

         <nav className="flex-1 w-full flex flex-col items-center space-y-4">
            <button 
              onClick={() => setActiveTabId('dashboard')}
              className={`p-3 rounded-xl transition-all duration-300 group relative ${activeTabId === 'dashboard' && (!isAuthenticated || searchedUser !== currentUser) ? 'bg-gray-800 text-primary-400' : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/50'}`}
              title="Dashboard"
            >
              <LayoutGridIcon className="w-6 h-6" />
              <span className="absolute left-14 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-gray-700 z-50">Dashboard</span>
            </button>

            {isAuthenticated && currentUser && (
               <button 
                 onClick={() => handleUserFetch(currentUser)}
                 className={`p-3 rounded-xl transition-all duration-300 group relative ${activeTabId === 'dashboard' && searchedUser === currentUser ? 'bg-primary-900/30 text-primary-400' : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/50'}`}
               >
                 <UserIcon className="w-6 h-6" />
                 <span className="absolute left-14 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-gray-700 z-50">My Repositories</span>
               </button>
            )}
         </nav>

         <div className="mt-auto flex flex-col items-center space-y-4">
            <button 
                onClick={() => setShowTokenDialog(true)}
                className={`p-3 rounded-xl transition-all duration-300 group relative ${isAuthenticated ? 'text-green-500 bg-green-900/10' : 'text-gray-500 hover:text-white'}`}
            >
                <KeyIcon className="w-5 h-5" />
                <span className="absolute left-14 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-gray-700 z-50">
                    {isAuthenticated ? 'Settings' : 'Connect GitHub'}
                </span>
            </button>
            <div className={`w-2 h-2 rounded-full shadow-lg ${isAuthenticated ? 'bg-green-500 shadow-green-500/50' : 'bg-gray-700'}`}></div>
         </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-gray-950 relative">
        
        {/* Top Tab Bar Navigation */}
        <div className="h-12 bg-gray-900 border-b border-gray-800 flex items-end px-2 gap-1 overflow-x-auto no-scrollbar pt-2 select-none">
            {/* Dashboard Tab */}
            <button
              onClick={() => setActiveTabId('dashboard')}
              className={`group flex items-center px-4 h-9 rounded-t-lg text-xs font-medium border-t border-x border-transparent transition-all min-w-[120px] max-w-[200px]
                ${activeTabId === 'dashboard' 
                  ? 'bg-gray-950 border-gray-800 border-b-gray-950 text-primary-400 relative top-[1px]' 
                  : 'bg-gray-900 text-gray-500 hover:bg-gray-850 hover:text-gray-300 border-b-gray-800'}`}
            >
              <HomeIcon className="w-3.5 h-3.5 mr-2" />
              <span className="truncate">Portfolio</span>
            </button>

            {/* Open Repo Tabs */}
            {openRepos.map(repo => (
              <div 
                key={repo.id}
                onClick={() => setActiveTabId(repo.id)}
                className={`group flex items-center justify-between px-3 h-9 rounded-t-lg text-xs font-medium border-t border-x border-transparent transition-all min-w-[140px] max-w-[200px] cursor-pointer
                  ${activeTabId === repo.id 
                    ? 'bg-gray-950 border-gray-800 border-b-gray-950 text-white relative top-[1px]' 
                    : 'bg-gray-900 text-gray-500 hover:bg-gray-850 hover:text-gray-300 border-b-gray-800'}`}
              >
                <div className="flex items-center truncate mr-2">
                  <img src={repo.owner.avatar_url} className="w-3.5 h-3.5 rounded-full mr-2 opacity-70" alt="" />
                  <span className="truncate">{repo.name}</span>
                </div>
                <button 
                  onClick={(e) => closeRepo(e, repo.id)}
                  className={`p-0.5 rounded-md text-gray-500 hover:text-red-400 hover:bg-gray-800 transition-colors opacity-0 group-hover:opacity-100 ${activeTabId === repo.id ? 'opacity-100' : ''}`}
                >
                  <XIcon className="w-3 h-3" />
                </button>
              </div>
            ))}
        </div>

        {/* Content Viewport */}
        <div className="flex-1 overflow-hidden relative bg-gray-950">
           
           {/* Dashboard View */}
           <div className={`absolute inset-0 flex flex-col ${activeTabId === 'dashboard' ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none'}`}>
              
              {/* Search Header */}
              <div className="h-20 flex items-center px-8 border-b border-gray-800 bg-gray-950/80 backdrop-blur-md sticky top-0 z-20">
                  <div className="flex-1 max-w-3xl relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                       <SearchIcon className="w-5 h-5 text-gray-500 group-focus-within:text-primary-500 transition-colors" />
                    </div>
                    <form onSubmit={onSearchSubmit} className="w-full">
                      <input 
                          type="text" 
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Enter GitHub username..." 
                          className="w-full bg-gray-900/50 border border-gray-800 rounded-xl pl-12 pr-4 py-3 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 transition-all shadow-sm"
                      />
                    </form>
                  </div>
              </div>

              {/* Dashboard Content */}
              <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                 <div className="max-w-7xl mx-auto pb-10">
                    <div className="flex items-end justify-between mb-8">
                       <div>
                          <h1 className="text-3xl font-bold text-white tracking-tight mb-2 capitalize">
                             {searchedUser}'s Portfolio
                          </h1>
                          <p className="text-gray-400 text-sm">
                             Browsing {repos.length} {isAuthenticated && searchedUser.toLowerCase() === currentUser?.toLowerCase() ? 'repositories' : 'public repositories'}.
                          </p>
                       </div>
                    </div>

                    {loading ? (
                       <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                          {[...Array(6)].map((_, i) => (
                             <div key={i} className="h-56 bg-gray-900/50 rounded-xl border border-gray-800 animate-pulse"></div>
                          ))}
                       </div>
                    ) : (
                       <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                          {repos.map(repo => (
                             <RepoCard key={repo.id} repo={repo} onOpen={openRepo} />
                          ))}
                          {repos.length === 0 && !loading && (
                             <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-500">
                                <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center mb-4">
                                   <SearchIcon className="w-8 h-8 opacity-40" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-400 mb-1">No repositories found</h3>
                                <p className="text-sm">This user might not have any public repositories.</p>
                             </div>
                          )}
                       </div>
                    )}
                 </div>
              </div>
           </div>

           {/* Active Repo Tabs */}
           {openRepos.map(repo => (
              <div 
                key={repo.id} 
                className={`absolute inset-0 bg-gray-950 flex flex-col ${activeTabId === repo.id ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none'}`}
              >
                 <RepoTab repo={repo} />
              </div>
           ))}

        </div>

        {/* Token Modal */}
        {showTokenDialog && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
                <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md shadow-2xl p-6 animate-fade-in-up">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-primary-900/30 rounded-lg text-primary-400">
                                <KeyIcon className="w-6 h-6" />
                            </div>
                            <h2 className="text-lg font-bold text-white">Connect GitHub</h2>
                        </div>
                        <button onClick={() => setShowTokenDialog(false)} className="text-gray-500 hover:text-white">
                            <XIcon className="w-5 h-5" />
                        </button>
                    </div>
                    
                    <div className="bg-blue-900/20 border border-blue-800/50 p-4 rounded-lg mb-6">
                        <h4 className="text-blue-400 font-semibold text-xs uppercase mb-2">Important</h4>
                        <p className="text-gray-300 text-sm leading-relaxed">
                            To see your <b>Private Repositories</b>, you must select the <span className="text-white font-bold bg-gray-800 px-1 rounded border border-gray-700">repo</span> scope ("Full control of private repositories") when creating your token on GitHub.
                        </p>
                    </div>

                    <p className="text-gray-500 text-xs mb-6">
                        The token is stored securely in your browser's local storage and is used directly with the GitHub API.
                    </p>

                    <form onSubmit={onTokenSubmit}>
                        <div className="mb-6">
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Personal Access Token</label>
                            <input 
                                type="password" 
                                value={tokenInput}
                                onChange={(e) => setTokenInput(e.target.value)}
                                placeholder="ghp_..."
                                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all font-mono text-sm"
                                autoFocus
                            />
                        </div>
                        <div className="flex gap-3">
                            <button 
                                type="button"
                                onClick={() => setShowTokenDialog(false)}
                                className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm font-medium transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit"
                                disabled={!tokenInput}
                                className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Connect
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}

      </div>
    </div>
  );
}

export default App;
