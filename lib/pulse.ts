export interface PulseMetrics {
  watchTimeMs: number;
  scrollStopDurationMs: number;
  isLiked: boolean;
  isSaved?: boolean;
  commentCount: number;
  shareCount: number;
}

/**
 * Calculates a pulse score (intelligence interaction layer)
 * based on user interaction metrics.
 */
export function calculatePulseScore(metrics: PulseMetrics): number {
  let score = 0;
  
  // 1 point per second of watch time (max 50 points)
  const watchSeconds = metrics.watchTimeMs / 1000;
  score += Math.min(watchSeconds, 50);
  
  // 0.5 points per second of scroll stop (reading intent)
  const scrollSeconds = metrics.scrollStopDurationMs / 1000;
  score += Math.min(scrollSeconds * 0.5, 20);
  
  // Active interactions
  if (metrics.isLiked) score += 5;
  score += metrics.commentCount * 10;
  score += metrics.shareCount * 15;
  
  return Math.min(Math.round(score), 100);
}
