"use client";

import { useState } from "react";
import VideoPlayer from "./VideoPlayer";
import Image from "next/image";

export default function Media({ 
  media, 
  immersive = false,
  onClick
}: { 
  media: any; 
  immersive?: boolean;
  onClick?: () => void;
}) {
  const [clickEffect, setClickEffect] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    if (!immersive) {
      setClickEffect(true);
      setTimeout(() => setClickEffect(false), 300);
    }
    if (onClick) onClick();
  };

  if (!media) return null;

  return (
    <div 
      onClick={handleClick}
      className={`relative w-full overflow-hidden transition-all duration-300 ${immersive ? 'h-full' : 'h-[400px] cursor-pointer group bg-black'} ${clickEffect ? 'scale-[0.97] rounded-2xl opacity-90' : 'scale-100 rounded-none opacity-100'}`}
    >
      {media.type === "video" ? (
        <VideoPlayer src={media.url} immersive={immersive} />
      ) : (
        <img 
          src={media.url} 
          alt="Post Media" 
          className="w-full h-full object-cover"
          loading="lazy"
        />
      )}
      
      {/* Play Icon Overlay for non-immersive feed view */}
      {media.type === "video" && !immersive && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/10 dark:bg-black/30 opacity-0 group-hover:opacity-100 transition-all duration-500 pointer-events-none">
          <div className="w-14 h-14 rounded-full bg-white/20 dark:bg-black/40 backdrop-blur-md border border-white/40 dark:border-white/10 flex items-center justify-center pl-1 shadow-[0_4px_20px_rgba(0,0,0,0.1)] group-hover:border-[#F0B90B]/50 transition-colors duration-300">
            <svg className="w-6 h-6 text-white drop-shadow-md" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          </div>
        </div>
      )}

      {/* Click Visual Feedback Overlay */}
      {!immersive && (
        <div 
          className={`absolute inset-0 bg-[#F0B90B]/10 pointer-events-none transition-opacity duration-300 ${clickEffect ? 'opacity-100' : 'opacity-0'}`} 
        />
      )}
    </div>
  );
}
