"use client";

import { useState } from "react";
import PostCard from "@/components/PostCard";
import CommentModal from "@/components/CommentModal";
import { MOCK_FEED, getPostById } from "@/lib/data";

export default function FeedPage() {
  const [feed, setFeed] = useState(MOCK_FEED);
  const [commentPostId, setCommentPostId] = useState<number | null>(null);

  const handleCommentAdded = (text: string) => {
    if (!commentPostId) return;
    
    setFeed(prevFeed => prevFeed.map(post => {
      if (post.id === commentPostId) {
        return {
          ...post,
          cm: (post.cm || 0) + 1,
          comments: [...(post.comments || []), { id: Date.now(), uid: "me", text }]
        };
      }
      return post;
    }));
  };

  const activePost = commentPostId ? feed.find(p => p.id === commentPostId) : null;

  return (
    <div className="w-full min-h-screen bg-gray-50 dark:bg-[#080808] text-gray-900 dark:text-white selection:bg-[#F0B90B]/30 transition-colors duration-500">
      
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/70 dark:bg-[#080808]/80 backdrop-blur-xl border-b border-black/5 dark:border-white/5 py-4 px-5 pt-safe mb-6">
        <h1 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
          PulseMarket
        </h1>
      </header>

      {/* Main Feed Container */}
      <main className="max-w-[450px] mx-auto pb-20">
        {feed.map((post) => (
          <PostCard 
            key={post.id} 
            item={post} 
            onCommentClick={(item) => setCommentPostId(item.id)} 
          />
        ))}
      </main>

      {/* Shared Comment Modal */}
      {commentPostId && activePost && (
        <CommentModal 
          post={activePost} 
          onClose={() => setCommentPostId(null)}
          onCommentAdded={handleCommentAdded}
        />
      )}
      
    </div>
  );
}
