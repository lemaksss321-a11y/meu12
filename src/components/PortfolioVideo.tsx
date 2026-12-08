import { useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import PortfolioPlayback, { type PlaybackPosition } from "@/components/PortfolioPlayback";

type PortfolioVideoProps = {
  src: string;
  poster?: string;
  title: string;
};

const PortfolioVideo = ({ src, poster, title }: PortfolioVideoProps) => {
  const [expanded, setExpanded] = useState(false);
  const [initial, setInitial] = useState<PlaybackPosition>({ time: 0, playing: false });
  const position = useRef<PlaybackPosition>(initial);

  return (
    <>
      {expanded ? <div className="aspect-video w-full bg-background" /> : (
        <PortfolioPlayback src={src} poster={poster} title={title} initial={initial}
          onExpand={(next) => { position.current = next; setInitial(next); setExpanded(true); }} />
      )}
      <Dialog open={expanded} onOpenChange={(open) => {
        if (!open) setInitial({ time: position.current.time, playing: false });
        setExpanded(open);
      }}>
        <DialogContent aria-describedby={undefined} className="w-[calc(100%-1rem)] max-w-6xl p-0 gap-0 overflow-hidden bg-background border-border">
          <DialogTitle className="font-display text-base text-foreground px-5 py-4 pr-12">{title}</DialogTitle>
          <PortfolioPlayback src={src} poster={poster} title={title} initial={initial} expanded
            onPosition={(next) => { position.current = next; }} />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PortfolioVideo;