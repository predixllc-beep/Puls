"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getPostById, USERS } from "@/lib/data";
import { calculatePulseScore, PulseMetrics } from "@/lib/pulse";
import Media from "@/components/Media";
import CommentModal from "@/components/CommentModal";

export default function PostDetail() {
  const params = useParams();
  const router = useRouter();
  const postId = Number(params?.id);
  
  const [post, setPost] = useState<any>(() => postId ? getPostById(postId) : null);
  const [showComments, setShowComments] = useState(false);
  
  // Pulse tracking state
  const [sessionData, setSessionData] = useState<PulseMetrics>({
    watchTimeMs: 0,
    scrollStopDurationMs: 0,
    isLiked: false,
    commentCount: 0,
    shareCount: 0
  });
  const [isShareAnimating, setIsShareAnimating] = useState(false);

  useEffect(() => {
    let timer: any;
    if (postId) {
      if (post) {
        // Start watch timer
        timer = setInterval(() => {
          setSessionData(prev => ({...prev, watchTimeMs: prev.watchTimeMs + 1000}));
        }, 1000);
      }
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [postId, post]);

  if (!post) {
    return (
      <div className="w-full h-screen bg-black flex items-center justify-center text-white">
        <div className="w-8 h-8 rounded-full border-t-2 border-l-2 border-blue-500 animate-spin"></div>
      </div>
    );
  }

  const isAd = post.type === "insight-ad";
  const user = isAd ? USERS.kael : USERS[post.uid] || USERS.me;
  
  const handleLike = () => {
    setSessionData(p => ({ ...p, isLiked: !p.isLiked }));
    setPost((p: any) => ({ ...p, hl: p.hl + (sessionData.isLiked ? -1 : 1) }));
  };

  const handleAddComment = (text: string) => {
    setPost((p: any) => ({
      ...p,
      cm: (p.cm || 0) + 1,
      comments: [...(p.comments || []), { id: Date.now(), uid: "me", text }]
    }));
    setSessionData(prev => ({...prev, commentCount: prev.commentCount + 1}));
  };

  return (
    <div className="relative w-full h-[100dvh] bg-black overflow-hidden font-sans">
      
      {/* Background Media */}
      <div className="absolute inset-0 z-0">
         <Media media={post.media} immersive={true} />
      </div>
      
      {/* Dark overlay for text readability at bottom */}
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10 pointer-events-none" />

      {/* Top Nav */}
      <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between p-4 pt-safe">
        <button onClick={() => router.back()} className="w-10 h-10 flex items-center justify-center rounded-full bg-black/40 backdrop-blur-md text-white border border-white/10 active:scale-95 transition-transform">
           <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/></svg>
        </button>
        <div className="px-4 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10">
          <span className="text-white text-xs font-semibold tracking-wider font-mono">
            {post.type.toUpperCase()}
          </span>
        </div>
        <div className="w-10" /> {/* Spacer for centering */}
      </div>

      {/* Main UI Overlay (TikTok style mapping: Bottom Left for info, Bottom Right for actions) */}
      <div className="absolute bottom-0 inset-x-0 z-20 p-4 pb-safe flex items-end">
        
        {/* Left Side: Post Info */}
        <div className="flex-1 flex flex-col gap-3 pr-14">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-blue-900 border border-white/20 flex items-center justify-center">
              <span className="text-sm font-bold text-white">{user?.av || "◉"}</span>
            </div>
            <span className="text-white font-bold text-[15px] drop-shadow-md">
              {user?.handle || user?.n}
            </span>
            {isAd && (
              <span className="bg-green-500/20 text-green-300 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ml-1 border border-green-500/30">
                Sponsorlu
              </span>
            )}
          </div>
          
          <p className="text-white text-[15px] font-medium leading-normal drop-shadow-md">
            {post.text}
          </p>

          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-1">
              {post.tags.map((t: string) => (
                <span key={t} className="text-white/90 text-sm font-bold shadow-black drop-shadow-md">
                  #{t}
                </span>
              ))}
            </div>
          )}
          
          {isAd && post.exp && (
            <div className="mt-2 p-2.5 bg-green-500/10 border border-green-400/30 rounded-xl backdrop-blur-md">
              <div className="text-[10px] text-green-300 font-mono tracking-widest mb-1.5">ADVERTISING LOGIC</div>
              <p className="text-green-100 text-xs shadow-black drop-shadow">{JSON.parse(post.exp).logic}</p>
            </div>
          )}
          
          {post.music && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-white animate-pulse">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>
              </span>
              <div className="overflow-hidden w-[150px] relative h-5 mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)">
                <div className="absolute whitespace-nowrap text-white text-[13px] font-semibold animate-marquee">
                  {post.music} • {post.music} • {post.music} • 
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Action Buttons */}
        <div className="flex flex-col items-center gap-4 pb-2">
          
          {/* Avatar (with '+' button mock) */}
          <div className="relative mb-2">
             <div className="w-11 h-11 rounded-full border-2 border-white bg-gray-800 flex items-center justify-center overflow-hidden">
               <span className="text-xl">{user?.av}</span>
             </div>
             <button className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-5 h-5 bg-[#ff0050] rounded-full text-white flex items-center justify-center font-bold text-lg border-2 border-black leading-none">
               +
             </button>
          </div>

          {/* Like */}
          <button onClick={handleLike} className="flex flex-col items-center gap-1 group">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform group-active:scale-75 ${sessionData.isLiked ? 'text-[#ff0050]' : 'text-white'}`}>
              <svg className="w-8 h-8" fill={sessionData.isLiked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
            </div>
            <span className="text-white text-xs font-semibold opacity-90 drop-shadow-md">{post.hl || 0}</span>
          </button>

          {/* Comment */}
          <button onClick={() => setShowComments(true)} className="flex flex-col items-center gap-1 group">
            <div className="w-10 h-10 rounded-full flex items-center justify-center transition-transform group-active:scale-75 text-white">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
            </div>
            <span className="text-white text-xs font-semibold opacity-90 drop-shadow-md">{post.cm || 0}</span>
          </button>

          {/* Share */}
          <button className="flex flex-col items-center gap-1 group" onClick={() => {
            setSessionData(p => ({...p, shareCount: p.shareCount + 1}));
            setIsShareAnimating(true);
            setTimeout(() => setIsShareAnimating(false), 300);
          }}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform group-active:scale-75 text-white ${isShareAnimating ? 'text-blue-400' : ''}`}>
               <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6.632l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
            </div>
            <span className={`text-xs font-semibold opacity-90 drop-shadow-md ${isShareAnimating ? 'animate-pop text-blue-400' : 'text-white'}`}>
              {sessionData.shareCount > 0 ? sessionData.shareCount : "Paylaş"}
            </span>
          </button>
          
          {/* Save */}
          <button className="flex flex-col items-center gap-1 group" onClick={() => {
            const isSaved = sessionData.isSaved;
            setSessionData(p => ({...p, isSaved: !isSaved}));
          }}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform group-active:scale-75 ${sessionData.isSaved ? 'text-yellow-400' : 'text-white'}`}>
               <svg className="w-8 h-8" fill={sessionData.isSaved ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg>
            </div>
            <span className="text-white text-xs font-semibold opacity-90 drop-shadow-md">Kaydet</span>
          </button>
          
          {/* Debug Pulse Score (Optional/Hidden usually, displaying for testing) */}
          <div className="mt-2 text-[8px] text-gray-500 font-mono text-center leading-none">
            PULSE<br/>{calculatePulseScore(sessionData)}
          </div>
          
        </div>
      </div>

      {showComments && (
        <CommentModal 
          post={post}
          onClose={() => setShowComments(false)}
          onCommentAdded={handleAddComment}
        />
      )}

    </div>
  );
}
