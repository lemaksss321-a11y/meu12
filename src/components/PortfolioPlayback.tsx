import { useEffect, useRef, useState } from "react";
import { Maximize2, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { videoFallbacks } from "@/lib/portfolioVideoSources";
import { pauseOtherPortfolioVideos, PORTFOLIO_MUSIC_VOLUME } from "@/lib/portfolioPlayback";
import music from "@/assets/portfolio/trilha-instrumental.mp3.asset.json";

export type PlaybackPosition = { time: number; playing: boolean };
type Props = {
  src: string;
  poster?: string;
  title: string;
  initial: PlaybackPosition;
  expanded?: boolean;
  onExpand?: (position: PlaybackPosition) => void;
  onPosition?: (position: PlaybackPosition) => void;
};

const PortfolioPlayback = ({ src, poster, title, initial, expanded, onExpand, onPosition }: Props) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  const startMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = PORTFOLIO_MUSIC_VOLUME;
    void audio.play().catch(() => undefined);
  };

  useEffect(() => {
    const video = videoRef.current;
    const audio = audioRef.current;
    if (!video) return;
    const restore = () => {
      if (initial.time > 0) video.currentTime = initial.time;
      if (audio) audio.currentTime = initial.time % 64;
      if (initial.playing) void video.play().catch(() => setError(true));
    };
    video.addEventListener("loadedmetadata", restore, { once: true });
    if (initial.playing) void video.play().catch(() => setError(true));
    return () => {
      video.removeEventListener("loadedmetadata", restore);
      video.pause();
      audio?.pause();
    };
  }, [src, initial.time, initial.playing]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) {
      video.pause();
      audioRef.current?.pause();
      return;
    }
    startMusic();
    void video.play().then(() => setError(false)).catch(() => {
      audioRef.current?.pause();
      setError(true);
    });
  };

  return (
    <div className={`relative w-full bg-background overflow-hidden ${expanded ? "h-[min(72dvh,800px)]" : "aspect-video"}`}>
      <video
        ref={videoRef}
        data-portfolio-video
        poster={poster || undefined}
        aria-label={`Demonstração de ${title}`}
        className="w-full h-full object-contain"
        playsInline
        muted
        preload={initial.playing || initial.time > 0 ? "metadata" : "none"}
        onTimeUpdate={() => {
          const video = videoRef.current;
          if (video) onPosition?.({ time: video.currentTime, playing: !video.paused });
        }}
        onPlay={() => {
          const video = videoRef.current;
          if (!video) return;
          pauseOtherPortfolioVideos(video);
          setPlaying(true);
          startMusic();
          onPosition?.({ time: video.currentTime, playing: true });
        }}
        onPause={() => {
          setPlaying(false);
          audioRef.current?.pause();
        }}
        onPlaying={() => {
          setError(false);
          startMusic();
        }}
        onEnded={() => {
          setPlaying(false);
          audioRef.current?.pause();
        }}
        onError={() => {
          if (!videoRef.current?.error) return;
          audioRef.current?.pause();
          setError(true);
        }}
      >
        <source src={src || undefined} type={/\.mp4($|\?)/i.test(src) ? "video/mp4" : undefined} />
        {videoFallbacks[src] && <source src={videoFallbacks[src]} type="video/webm" />}
      </video>
      <audio ref={audioRef} src={music.url} loop preload="none" aria-hidden="true" />
      {onExpand && (
        <Button
          type="button"
          variant="ghost"
          aria-label={`Ampliar ${title}`}
          title="Ampliar vídeo"
          className="absolute inset-0 w-full h-full rounded-none hover:bg-transparent focus-visible:ring-inset group/expand"
          onClick={(event) => {
            event.stopPropagation();
            const video = videoRef.current;
            if (!video) return;
            const position = { time: video.currentTime, playing: !video.paused };
            video.pause();
            onExpand(position);
          }}
        >
          <Maximize2 className="absolute right-3 bottom-3 text-primary opacity-70 group-hover/expand:opacity-100" />
        </Button>
      )}
      <Button
        type="button"
        size="icon"
        variant="default"
        className="absolute z-10 rounded-full shadow-lg bottom-3 left-3"
        aria-label={`${playing ? "Pausar" : "Reproduzir"} ${title}`}
        title={playing ? "Pausar" : "Reproduzir"}
        onClick={(event) => { event.stopPropagation(); togglePlayback(); }}
      >
        {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
      </Button>
      {error && <p role="alert" className="absolute bottom-14 inset-x-0 bg-background/90 p-2 text-center text-xs text-foreground">Não foi possível reproduzir o vídeo. Tente novamente.</p>}
    </div>
  );
};

export default PortfolioPlayback;