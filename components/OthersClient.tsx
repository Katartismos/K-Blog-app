/**
 * Others Client Component
 * 
 * The client-side controller for the "Archives" / "Older Posts" page.
 * features:
 * - A tag cloud for filtering posts by category.
 * - A responsive 3-column grid layout for displaying posts.
 * - Pure CSS entrance animations with capped stagger delays.
 */

'use client'

import { useState } from 'react'

import Header from '@/components/Header'
import Footer from '@/components/Footer'
import LatestArticleCard from '@/components/LatestArticle'
import type { Article } from '@/lib/constants'

// Fallback topics to show in the tag cloud if none are provided from the server
const FALLBACK_TOPICS = [
  { name: 'Technology', count: 0 },
  { name: 'Lifestyle', count: 0 },
  { name: 'Travel', count: 0 },
  { name: 'Foods', count: 0 },
  { name: 'Photography', count: 0 },
];

interface OthersClientProps {
  olderPosts: Article[];
  topics?: { name: string; count: number }[];
}

const OthersClient: React.FC<OthersClientProps> = ({ olderPosts, topics }) => {
  // State for active category filter
  const [selectedTag, setSelectedTag] = useState<string>('All');

  /**
   * Filter Logic
   * 
   * Filters the 'olderPosts' array based on the selected tag.
   */
  const filteredPosts = selectedTag === 'All'
    ? olderPosts
    : olderPosts.filter(article => (article.category || 'TECHNOLOGY').toUpperCase() === selectedTag.toUpperCase());

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-gray-100 antialiased transition-colors duration-300">
      <Header />

      <main className="grow max-w-[90%] mx-auto px-4 sm:px-2 lg:px-20 py-10">
        <section className="mb-16">
          
          {/* Header Section: Title and Tag Cloud */}
          <div className="animate-entrance mb-12 border-b border-gray-200 dark:border-slate-850 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-gray-100 mb-2">OLDER POSTS</h1>
              <p className="text-gray-600 dark:text-gray-300">Discover more from our archives.</p>
            </div>

            {/* Horizontal Tag Cloud (Filters) */}
            <div className="flex flex-wrap gap-2">
              {['All', ...(topics || FALLBACK_TOPICS).map(t => t.name)].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={selectedTag === tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`text-xs font-medium px-3 py-1 rounded-full border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                    selectedTag === tag 
                      ? 'bg-amber-700 text-white border-amber-700 dark:bg-amber-600 dark:border-amber-500' 
                      : 'border-gray-300 dark:border-slate-700 text-gray-600 dark:text-gray-300 hover:bg-amber-50 dark:hover:bg-slate-800 dark:hover:text-amber-500'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Posts Grid */}
          {filteredPosts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPosts.map((article, idx) => (
                <div
                  key={article._id || idx}
                  className="animate-entrance"
                  style={{ animationDelay: `${Math.min(idx, 8) * 50 + 60}ms` }}
                >
                  <LatestArticleCard
                    article={article}
                    isSmallCard={false}
                    priority={idx < 3}
                  />
                </div>
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="text-center py-20">
              <h3 className="text-4xl text-gray-500 dark:text-gray-400 font-medium pt-30">No older posts found.</h3>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default OthersClient;
