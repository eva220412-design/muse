import React, { useEffect, useState } from 'react';
import { fetchEntertainment } from '../services/geminiService';
import { MovieItem, UserReview } from '../types';
import { Star, Tv, Film, Clapperboard, Trash2, Library, TrendingUp } from 'lucide-react';

type TabView = 'trending' | 'library';

const EntertainmentSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabView>('trending');
  const [items, setItems] = useState<MovieItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<Record<string, UserReview>>({});
  const [activeReviewId, setActiveReviewId] = useState<string | null>(null);
  const [tempReviewText, setTempReviewText] = useState("");
  const [tempRating, setTempRating] = useState(0);

  // Load reviews from local storage
  useEffect(() => {
    const saved = localStorage.getItem('user_reviews');
    if (saved) {
      setReviews(JSON.parse(saved));
    }
  }, []);

  const loadItems = async () => {
    setLoading(true);
    try {
      const data = await fetchEntertainment();
      setItems(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleSaveReview = (movie: MovieItem) => {
    if (!tempRating) return;
    const newReview: UserReview = {
      id: movie.title,
      rating: tempRating,
      comment: tempReviewText,
      timestamp: Date.now(),
      movieDetails: movie
    };
    
    const updated = { ...reviews, [movie.title]: newReview };
    setReviews(updated);
    localStorage.setItem('user_reviews', JSON.stringify(updated));
    setActiveReviewId(null);
    setTempRating(0);
    setTempReviewText("");
  };

  const handleDeleteReview = (movieTitle: string) => {
    const updated = { ...reviews };
    delete updated[movieTitle];
    setReviews(updated);
    localStorage.setItem('user_reviews', JSON.stringify(updated));
  };

  const openReview = (movieTitle: string) => {
    const existing = reviews[movieTitle];
    setTempRating(existing?.rating || 0);
    setTempReviewText(existing?.comment || "");
    setActiveReviewId(movieTitle);
  };

  const getDisplayedItems = () => {
    if (activeTab === 'trending') return items;
    // For library, convert reviews object to array of MovieItems (stored in movieDetails)
    // We filter out any malformed reviews that might lack movieDetails from older versions
    return Object.values(reviews)
      .map(r => r.movieDetails)
      .filter(Boolean)
      .sort((a, b) => {
         // Sort by review timestamp descending
         const timeA = reviews[a.title]?.timestamp || 0;
         const timeB = reviews[b.title]?.timestamp || 0;
         return timeB - timeA;
      });
  };

  const displayedItems = getDisplayedItems();

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="flex flex-col md:flex-row justify-between items-end border-b border-gray-200 pb-4 gap-4">
        <div>
          <h2 className="text-3xl font-serif font-bold text-gray-900">
            {activeTab === 'trending' ? 'Now Showing' : 'My Collection'}
          </h2>
          <p className="text-gray-500 mt-1">
            {activeTab === 'trending' 
              ? 'Trending Cinema & Series' 
              : 'Your rated movies and thoughts'
            }
          </p>
        </div>
        
        <div className="flex bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('trending')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'trending' ? 'bg-white shadow-sm text-black' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <TrendingUp size={16} />
            <span>Trending</span>
          </button>
          <button
            onClick={() => setActiveTab('library')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'library' ? 'bg-white shadow-sm text-black' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Library size={16} />
            <span>My Reviews</span>
          </button>
        </div>
      </div>

      {loading && activeTab === 'trending' ? (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1,2,3].map(i => <div key={i} className="h-96 bg-gray-200 rounded-lg animate-pulse" />)}
         </div>
      ) : displayedItems.length === 0 && activeTab === 'library' ? (
         <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-200">
            <Film className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-gray-900">No reviews yet</h3>
            <p className="text-gray-500">Rate trending movies to build your collection.</p>
            <button onClick={() => setActiveTab('trending')} className="mt-4 text-blue-600 hover:underline">
              Browse Trending
            </button>
         </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {displayedItems.map((item, idx) => {
            const userReview = reviews[item.title];
            const isReviewing = activeReviewId === item.title;

            return (
              <div key={`${item.title}-${idx}`} className="flex flex-col md:flex-row bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow duration-300">
                {/* Visual Placeholder/Poster Area */}
                <div className="md:w-1/3 bg-gray-800 relative group min-h-[250px] md:min-h-full overflow-hidden">
                    <img 
                        src={item.posterUrl || `https://picsum.photos/seed/${encodeURIComponent(item.title)}/400/600`}
                        alt={item.title}
                        onError={(e) => {
                            // Fallback if the provided URL fails
                            (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${encodeURIComponent(item.title)}/400/600`;
                        }}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-4">
                    <div className="text-white">
                        <h3 className="text-xl font-bold leading-tight">{item.title}</h3>
                        <div className="flex items-center space-x-2 text-sm mt-1 text-gray-300">
                            {item.type === 'Movie' ? <Film size={14} /> : <Tv size={14} />}
                            <span>{item.year}</span>
                        </div>
                    </div>
                  </div>
                </div>

                {/* Info Area */}
                <div className="md:w-2/3 p-6 flex flex-col">
                  {/* Ratings */}
                  <div className="flex flex-wrap gap-3 mb-4">
                    {item.imdbRating && (
                        <span className="px-2 py-1 bg-[#F5C518]/10 text-[#F5C518] border border-[#F5C518]/20 text-xs font-bold rounded flex items-center">
                            IMDb {item.imdbRating}
                        </span>
                    )}
                    {item.doubanRating && (
                        <span className="px-2 py-1 bg-[#007722]/10 text-[#007722] border border-[#007722]/20 text-xs font-bold rounded flex items-center">
                            Douban {item.doubanRating}
                        </span>
                    )}
                  </div>

                  <p className="text-gray-600 text-sm mb-4 leading-relaxed line-clamp-3">
                    {item.description}
                  </p>

                  <div className="bg-gray-50 p-3 rounded-lg text-xs text-gray-500 italic mb-4 border border-gray-100">
                    <Clapperboard className="inline w-3 h-3 mr-1 text-gray-400" />
                    "{item.reviewsSummary}"
                  </div>

                  {/* User Review Section */}
                  <div className="mt-auto border-t border-gray-100 pt-4">
                    {!isReviewing && !userReview && (
                        <button 
                            onClick={() => openReview(item.title)}
                            className="text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center group/btn"
                        >
                            <Star className="w-4 h-4 mr-1 group-hover/btn:fill-blue-600 transition-colors" />
                            Rate & Review
                        </button>
                    )}

                    {!isReviewing && userReview && (
                        <div className="group relative bg-blue-50/50 p-3 rounded-lg border border-blue-100/50">
                            <div className="flex items-center justify-between mb-1">
                                <div className="flex">
                                    {[1,2,3,4,5].map(star => (
                                        <Star key={star} size={14} className={star <= userReview.rating ? "fill-amber-400 text-amber-400" : "text-gray-300"} />
                                    ))}
                                </div>
                                <span className="text-xs text-gray-400">
                                    {new Date(userReview.timestamp).toLocaleDateString()}
                                </span>
                            </div>
                            <p className="text-sm text-gray-800 italic">"{userReview.comment}"</p>
                            <div className="absolute top-2 right-2 hidden group-hover:flex space-x-2 bg-white/80 rounded px-1 backdrop-blur-sm">
                                <button onClick={() => openReview(item.title)} className="text-xs text-blue-500 hover:underline p-1">Edit</button>
                                <button onClick={() => handleDeleteReview(item.title)} className="text-xs text-red-500 hover:underline p-1">Delete</button>
                            </div>
                        </div>
                    )}

                    {isReviewing && (
                        <div className="animate-fade-in bg-gray-50 p-3 rounded-lg ring-1 ring-blue-100">
                            <div className="flex space-x-1 mb-2 justify-center">
                                {[1,2,3,4,5].map(star => (
                                    <button 
                                        key={star} 
                                        onClick={() => setTempRating(star)}
                                        className="focus:outline-none transform hover:scale-110 transition-transform"
                                    >
                                        <Star size={20} className={`transition-colors ${star <= tempRating ? "fill-amber-400 text-amber-400" : "text-gray-300 hover:text-amber-200"}`} />
                                    </button>
                                ))}
                            </div>
                            <textarea 
                                className="w-full text-sm p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none mb-2 bg-white"
                                placeholder="Your thoughts..."
                                rows={2}
                                value={tempReviewText}
                                onChange={(e) => setTempReviewText(e.target.value)}
                            />
                            <div className="flex justify-end space-x-2">
                                <button onClick={() => setActiveReviewId(null)} className="text-xs text-gray-500 px-2 py-1 hover:text-gray-700">Cancel</button>
                                <button 
                                    onClick={() => handleSaveReview(item)} 
                                    className="text-xs bg-primary text-white px-4 py-1.5 rounded-full hover:bg-black transition-colors disabled:opacity-50 font-medium"
                                    disabled={tempRating === 0}
                                >
                                    Save Review
                                </button>
                            </div>
                        </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default EntertainmentSection;
