
import React, { useEffect, useState } from 'react';
import { fetchTrendingNews } from '../services/geminiService';
import { NewsItem } from '../types';
import { ExternalLink, RefreshCw, Newspaper, ImageOff } from 'lucide-react';

const NewsSection: React.FC = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadNews = async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await fetchTrendingNews();
      if (data.length === 0) throw new Error("No data");
      setNews(data);
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-serif font-bold text-gray-900">Today's Briefing</h2>
          <p className="text-gray-500 mt-1">Culture, Finance, and Technology</p>
        </div>
        <button 
          onClick={loadNews}
          disabled={loading}
          className="p-2 rounded-full hover:bg-gray-200 transition-colors disabled:opacity-50"
          title="Refresh News"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="flex flex-col bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 h-[400px]">
              <div className="h-48 bg-gray-200 animate-pulse"></div>
              <div className="p-5 flex-1 space-y-3">
                 <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                 <div className="h-3 bg-gray-200 rounded animate-pulse w-full"></div>
                 <div className="h-3 bg-gray-200 rounded animate-pulse w-2/3"></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="text-center py-20 text-gray-500">
          <p>Unable to fetch latest news at this moment.</p>
          <button onClick={loadNews} className="text-blue-600 hover:underline mt-2">Try Again</button>
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {news.map((item, idx) => (
            <article 
              key={idx} 
              className="group relative bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col h-full"
            >
              <div className="h-48 overflow-hidden relative bg-gray-100">
                <img 
                  src={item.imageUrl || `https://picsum.photos/seed/${encodeURIComponent(item.title)}/600/400`} 
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  onError={(e) => {
                    // Fallback to a consistent seed based image if original fails
                    (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${encodeURIComponent(item.title)}/600/400`;
                  }}
                />
                <div className="absolute top-0 left-0 p-3 w-full bg-gradient-to-b from-black/50 to-transparent">
                  <span className={`text-[10px] font-bold tracking-wider uppercase px-2 py-1 rounded shadow-sm backdrop-blur-sm text-white ${
                     item.category === 'Culture' ? 'bg-pink-500/80' :
                     item.category === 'Finance' ? 'bg-emerald-500/80' : 'bg-blue-500/80'
                  }`}>
                    {item.category}
                  </span>
                </div>
              </div>
              
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-center mb-3">
                  {item.sourceName ? (
                    <span className="text-xs text-gray-400 flex items-center font-medium">
                       <Newspaper className="w-3 h-3 mr-1" />
                       {item.sourceName}
                    </span>
                  ) : <span></span>}
                  
                  {item.timestamp && <span className="text-xs text-gray-300">Just now</span>}
                </div>

                <h3 className="text-lg font-bold text-gray-900 mb-2 leading-tight group-hover:text-blue-600 transition-colors line-clamp-2">
                  {item.title}
                </h3>
                
                <p className="text-gray-600 text-sm leading-relaxed mb-4 flex-1 line-clamp-3">
                  {item.summary}
                </p>

                <div className="pt-4 border-t border-gray-50 mt-auto">
                  {item.sourceUrl ? (
                    <a 
                      href={item.sourceUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-xs font-semibold text-gray-900 hover:text-blue-600 transition-colors"
                    >
                      READ FULL STORY <ExternalLink className="w-3 h-3 ml-1" />
                    </a>
                  ) : (
                    <a 
                      href={`https://www.google.com/search?q=${encodeURIComponent(item.title)}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-xs font-semibold text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      SEARCH TOPIC <ExternalLink className="w-3 h-3 ml-1" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default NewsSection;
