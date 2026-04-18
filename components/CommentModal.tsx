"use client";

import { useState } from "react";

export default function CommentModal({ 
  post, 
  onClose,
  onCommentAdded
}: { 
  post: any; 
  onClose: () => void;
  onCommentAdded: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onCommentAdded(text);
    setText("");
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Bottom Sheet */}
      <div className="relative bg-[#111] border-t border-[#333] rounded-t-3xl h-[70vh] flex flex-col shadow-[0_-20px_40px_rgba(0,0,0,0.5)] animate-in slide-in-from-bottom-full duration-300">
        
        {/* Drag Handle & Header */}
        <div className="px-6 py-4 flex flex-col items-center border-b border-[#222]">
          <div className="w-12 h-1.5 bg-[#444] rounded-full mb-3" />
          <div className="w-full flex justify-between items-center">
            <span className="font-bold text-white text-lg">
              {post.comments?.length || 0} Yorum
            </span>
            <button onClick={onClose} className="text-[#888] hover:text-white pb-1 text-2xl leading-none">
              &times;
            </button>
          </div>
        </div>

        {/* Comment List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {post.comments?.map((c: any, i: number) => (
            <div key={i} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/50 flex items-center justify-center shrink-0">
                <span className="text-xs text-white">👤</span>
              </div>
              <div>
                <p className="text-xs text-[#888] font-medium mb-1">kullanıcı_{c.id}</p>
                <p className="text-sm text-gray-200">{c.text}</p>
              </div>
            </div>
          ))}
          {(!post.comments || post.comments.length === 0) && (
            <p className="text-center text-[#666] mt-10">İlk yorumu sen yaz!</p>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-[#222] bg-[#111] pb-safe">
          <form onSubmit={handleSubmit} className="flex gap-2 items-center">
            <input 
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Yorum ekle..."
              className={`flex-1 bg-[#222] border rounded-full px-4 py-2.5 text-sm text-white focus:outline-none transition-all duration-300 ${
                isFocused 
                  ? "animate-border-pulse border-blue-500 bg-[#2a2a2a]" 
                  : "border-[#333]"
              }`}
            />
            <button 
              type="submit"
              disabled={!text.trim()}
              className={`p-2.5 rounded-full transition-all duration-300 ${
                text.trim() && isFocused 
                  ? "bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.6)]" 
                  : "bg-gray-700 text-gray-400 opacity-50"
              }`}
            >
              <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
            </button>
          </form>
        </div>
        
      </div>
    </div>
  );
}
