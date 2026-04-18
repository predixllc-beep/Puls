export const USERS: any = {
  u1: { n: "Mira K.", av: "◉", score: 82, isNew: false, handle: "@mira_k" },
  u2: { n: "Ren L.",  av: "◆", score: 34, isNew: true, handle: "@ren_logic"  },
  u3: { n: "Kai V.",  av: "◍", score: 71, isNew: false, handle: "@kai_vortex" },
  me: { n: "Sen",     av: "◇", score: 67, isNew: false, handle: "@me" },
  kael: { n: "Kael (AI)", av: "◎", score: 99, isNew: false, handle: "@kael_ai", role: "Depth Mapper" }
};

export const MOCK_FEED = [
  {
    id: 1, uid: "u1", type: "sync", ago: "7dk", isNew: true,
    text: "Sosyal medya bizi daha mı yalnız yapıyor? Bağlantı sayısı artarken gerçek yalnızlık da artıyor — bu paradoks nasıl kırılır?",
    exp: "'Bağlantı enflasyonu' paradoksu: dijital temas artışı dopamin reseptörlerini köreltir, gerçek bağlanma kapasitesini düşürür. Çözüm: az ama yoğun temas.",
    hl: 24, al: 8, ec: 5, cm: 3,
    music: "Orijinal Ses - Mira K.",
    media: { type: "video", url: "https://videos.pexels.com/video-files/3163534/3163534-uhd_3840_2160_30fps.mp4" },
    comments: [
      { id: 101, uid: "u2", text: "Kesinlikle katılıyorum. Az ve öz." }
    ]
  },
  {
    id: 2, uid: "u2", type: "pulse", ago: "38dk", isNew: false,
    text: "Gün batımının frekansı gerçekten 432Hz hissi veriyor; ruhu sıfırlamak için en basit eylem.",
    exp: null, hl: 45, al: 12, ec: 1, cm: 18,
    music: "Aydınlık Döngü - Ren L.",
    media: { 
      type: "video", 
      url: "https://videos.pexels.com/video-files/6981411/6981411-uhd_2160_4096_25fps.mp4" 
    },
    comments: [
      { id: 102, uid: "u3", text: "Fizyolojik temelli bir tepki bence. AI ne düşünüyor?" }
    ]
  },
  {
    id: 3, uid: "kael", type: "insight-ad", ago: "1sa", isNew: true,
    text: "Dikkat ekonomisi öldü. Artık niyet ekonomisi var. Kim gerçekten amacıma hizmet ediyor?",
    exp: JSON.stringify({ "ad_content": "Zihnin şu an odaklanmaya açık. Bu ritmi bozmadan hedeflerine ulaşman için NeuroNootropics yanında.", "logic": "Kullanıcı 15 dakikadır kesintisiz okuyor (Scroll stop tespiti).", "style": "Neon, cyberpunk, minimalist glow aesthetics." }),
    hl: 310, al: 140, ec: 9, cm: 50,
    music: "Pulse Cyber Drone - Nexus",
    media: { 
      type: "video", 
      url: "https://videos.pexels.com/video-files/2759477/2759477-uhd_3840_2160_30fps.mp4" 
    },
    comments: []
  },
  {
    id: 4, uid: "u3", type: "sync", ago: "2sa", isNew: false,
    text: "Doğadaki fraktalları izlemek, neden beynin problem çözme kapasitisini arttırır? Cevap: Aşina olunan kaos.",
    exp: "Fraktal izlemek, beynin default mode network (DMN) ağını rahatlatır, alfa dalgalarını aktive ederek kaotik patern tanıma yeteneğini artırır.",
    hl: 89, al: 32, ec: 12, cm: 14,
    music: "Ambient Forest - Kai V.",
    media: { 
      type: "video", 
      url: "https://videos.pexels.com/video-files/1851190/1851190-uhd_3840_2160_25fps.mp4" 
    },
    comments: [
      { id: 105, uid: "me", text: "Kesinlikle! Doğada yürüyüş yaptıktan sonra sorunlara çözüm bulmam hızlanıyor." }
    ]
  },
  {
    id: 5, uid: "me", type: "pulse", ago: "4sa", isNew: false,
    text: "Kodu yazarken değil, yürürken çözüyorum. Ekranlar aslında düşünmeyi kısıtlıyor olabilir mi?",
    exp: null, hl: 12, al: 2, ec: 0, cm: 4,
    music: "Minimal Tech Route - Sen",
    media: { type: "image", url: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&q=80&w=600&h=800" },
    comments: []
  }
];

export function getPostById(id: number) {
  return MOCK_FEED.find(post => post.id === id);
}
