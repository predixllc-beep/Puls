"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Media from "./Media";
import { USERS } from "@/lib/data";

const Notch = ({ isNew }: { isNew?: boolean }) => {
  const [isActive, setIsActive] = useState(false);

  return (
    <div 
      onClick={(e) => { e.stopPropagation(); setIsActive(!isActive); }}
      className={`absolute top-0 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center gap-1.5 cursor-pointer group transition-all duration-500 ease-out origin-top rounded-b-[16px] border-b border-x backdrop-blur-md
        ${isActive 
          ? 'w-28 h-6 bg-white/20 dark:bg-black/60 border-[#F0B90B]/50 shadow-[0_0_15px_rgba(240,185,11,0.3)] scale-105' 
          : 'w-20 h-5 bg-white/5 dark:bg-black/30 border-black/5 dark:border-white/10 hover:w-24 hover:h-6 hover:bg-white/20 dark:hover:bg-black/50 hover:scale-[1.05] hover:border-[#F0B90B]/30 hover:shadow-[0_0_10px_rgba(240,185,11,0.15)]'
        }`}
      style={{ willChange: "transform, width, height" }}
    >
      {isNew && <div className={`rounded-full bg-[#F0B90B] transition-all duration-300 ${isActive ? 'w-2 h-2 shadow-[0_0_12px_#F0B90B]' : 'w-1.5 h-1.5 animate-pulse shadow-[0_0_8px_#F0B90B]'}`} title="Yeni Sinyal" />}
      <div className={`h-[2px] rounded-full transition-all duration-300 ${isActive ? 'w-6 bg-[#F0B90B] shadow-[0_0_8px_#F0B90B]' : 'w-4 bg-black/20 dark:bg-white/20 group-hover:bg-[#F0B90B]/70'}`} />
    </div>
  );
};

export default function PostCard({ 
  item,
  onCommentClick
}: { 
  item: any;
  onCommentClick: (item: any) => void;
}) {
  const router = useRouter();
  
  // Resolve user info
  const isAd = item.type === "insight-ad";
  const user = isAd ? USERS.kael : USERS[item.uid] || USERS.me;

  const [isSaved, setIsSaved] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState<number>(Number(item.hl) || 0);

  const [shareCount, setShareCount] = useState<number>(Number(item.sh) || 0);
  const [isShareAnimating, setIsShareAnimating] = useState(false);

  const handleMediaClick = () => {
    router.push(`/post/${item.id}`);
  };

  const handleLikeClick = () => {
    setIsLiked(!isLiked);
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
  };

  const handleShareClick = () => {
    setShareCount((prev: number) => prev + 1);
    setIsShareAnimating(true);
    setTimeout(() => setIsShareAnimating(false), 300);
  };

  const isNew = item.isNew;

  return (
    <div className={`relative w-full rounded-3xl overflow-hidden mb-6 flex flex-col transition-all duration-500 shadow-md dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] backdrop-blur-xl bg-white/60 dark:bg-[#111111]/80 border ${isNew ? 'border-[#F0B90B]/30' : 'border-black/5 dark:border-white/5'}`}>
      
      <Notch isNew={isNew} />

      {/* Header (Padding applied) */}
      <div className="px-5 py-4 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-[#222] border border-black/5 dark:border-white/10 flex items-center justify-center relative flex-shrink-0 backdrop-blur-sm">
            <span className="text-gray-800 dark:text-white text-sm">{user?.av || "◉"}</span>
            {user?.score >= 70 && (
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#F0B90B] border-2 border-white dark:border-[#111] rounded-full shadow-[0_0_8px_rgba(240,185,11,0.5)]"></span>
            )}
          </div>
          
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-medium text-gray-900 dark:text-gray-100 tracking-tight">{user?.n}</span>
              {isAd && <span className="text-[9px] text-[#F0B90B] bg-[#F0B90B]/10 px-1.5 py-0.5 rounded-full border border-[#F0B90B]/20 uppercase tracking-widest font-semibold">Ad</span>}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500 dark:text-gray-400 text-[11px] font-mono opacity-80">{item.ago}</span>
            </div>
          </div>
        </div>
        
        {/* Type Pill */}
        <div className="px-2.5 py-1 rounded-full text-[9px] font-mono tracking-widest border border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5 text-gray-600 dark:text-gray-400 uppercase">
          {item.type}
        </div>
      </div>

      {/* FULL-WIDTH MEDIA (No Padding - Negative Margins inside container) */}
      <div className="-mx-0 -mt-2">
        <Media media={item.media} onClick={handleMediaClick} immersive={false} />
      </div>

      {/* Content & Interactions (Padding applied) */}
      <div className="px-5 py-4 pb-5 flex flex-col relative z-10 bg-gradient-to-b from-transparent to-white/10 dark:to-black/40">
        
        {/* Interaction Bar */}
        <div className="flex items-center gap-5 mb-4">
          <button 
            onClick={handleLikeClick}
            className={`flex items-center gap-1.5 transition-all duration-300 hover:scale-105 active:scale-95 ${isLiked ? 'text-[#F0B90B]' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'}`}
          >
            <svg className="w-[22px] h-[22px]" fill={isLiked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
            <span className="text-xs font-semibold">{likeCount}</span>
          </button>
          
          <button 
            onClick={() => onCommentClick(item)} 
            className="flex items-center gap-1.5 transition-all duration-300 hover:scale-105 active:scale-95 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
          >
            <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
            <span className="text-xs font-semibold">{item.cm || 0}</span>
          </button>
          
          {/* Share Button (Left justified in the group) */}
          <button 
            onClick={handleShareClick}
            className="flex items-center gap-1.5 transition-all duration-300 hover:scale-105 active:scale-95 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
          >
            <svg className={`w-[22px] h-[22px] ${isShareAnimating ? 'text-[#F0B90B] drop-shadow-[0_0_5px_rgba(240,185,11,0.6)]' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6.632l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
            <span className={`text-xs font-semibold ${isShareAnimating ? 'animate-pop text-[#F0B90B]' : ''}`}>
              {shareCount > 0 ? shareCount : ""}
            </span>
          </button>

          {/* Save Button (Right aligned) */}
          <button 
            onClick={() => setIsSaved(!isSaved)}
            className={`flex items-center gap-1.5 transition-all duration-300 hover:scale-105 active:scale-95 ml-auto ${isSaved ? 'text-[#F0B90B]' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'}`}
          >
            <svg className="w-[22px] h-[22px]" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg>
            {isSaved && <span className="absolute w-1 h-1 rounded-full bg-[#F0B90B] animate-ping" />}
          </button>
        </div>

        {/* Text Post */}
        <p className="text-[14px] leading-relaxed text-gray-800 dark:text-gray-200 line-clamp-3">
          {item.text}
        </p>

        {item.music && (
           <div className="mt-3 flex items-center gap-2 max-w-[200px] opacity-70">
             <span className="text-gray-500 dark:text-gray-400"><svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg></span>
             <div className="overflow-hidden w-full relative h-[16px]">
                <div className="absolute whitespace-nowrap text-gray-600 dark:text-gray-400 text-[10px] uppercase font-mono animate-marquee tracking-widest">
                  {item.music} • {item.music} •
                </div>
             </div>
           </div>
        )}

        {/* Tags */}
        {item.tags && item.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {item.tags.map((t: string) => (
              <span key={t} className="text-[10px] font-mono tracking-widest text-gray-600 dark:text-gray-400 bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 px-2 py-1 rounded-lg">
                #{t}
              </span>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
