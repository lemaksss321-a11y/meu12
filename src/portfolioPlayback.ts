export const PORTFOLIO_MUSIC_VOLUME = 0.22;

export const pauseOtherPortfolioVideos = (current: HTMLVideoElement) => {
  document.querySelectorAll<HTMLVideoElement>('video[data-portfolio-video]').forEach((video) => {
    if (video !== current) video.pause();
  });
};