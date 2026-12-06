export type RecapVideo = { provider: 'youtube' | 'vimeo'; video_id: string };

export function parseRecapVideo(value: string): RecapVideo | null {
  const url = URL.parse(value.trim());
  if (!url || url.protocol !== 'https:' || url.username || url.password || url.port) return null;
  const parts = url.pathname.split('/').filter(Boolean);
  let videoId: string | null = null;
  if (url.hostname === 'youtu.be' && parts.length === 1) videoId = parts[0];
  if (
    ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(
      url.hostname,
    )
  ) {
    if (url.pathname === '/watch') videoId = url.searchParams.get('v');
    if (parts.length === 2 && ['embed', 'shorts', 'live'].includes(parts[0])) videoId = parts[1];
  }
  if (videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)) {
    return { provider: 'youtube', video_id: videoId };
  }
  if (['vimeo.com', 'www.vimeo.com', 'player.vimeo.com'].includes(url.hostname)) {
    const id =
      parts.length === 1 ? parts[0] : parts.length === 2 && parts[0] === 'video' ? parts[1] : '';
    if (/^[0-9]{1,12}$/.test(id)) return { provider: 'vimeo', video_id: id };
  }
  return null;
}

export function recapVideoLinks({ provider, video_id }: RecapVideo) {
  return provider === 'youtube'
    ? {
        external: `https://www.youtube.com/watch?v=${video_id}`,
        player: `https://www.youtube-nocookie.com/embed/${video_id}?autoplay=1&rel=0`,
      }
    : {
        external: `https://vimeo.com/${video_id}`,
        player: `https://player.vimeo.com/video/${video_id}?autoplay=1&dnt=1`,
      };
}
