import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import PortfolioVideo from "@/components/PortfolioVideo";
import { pauseOtherPortfolioVideos, PORTFOLIO_MUSIC_VOLUME } from "@/lib/portfolioPlayback";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Demonstrações do portfólio", () => {
  it("amplia a demonstração ao tocar no centro e preserva a posição", () => {
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => undefined);
    render(<PortfolioVideo src="/demo.mp4" title="Projeto" />);
    const video = document.querySelector("video");
    if (!video) throw new Error("Vídeo ausente");
    video.currentTime = 12;
    fireEvent.click(screen.getByRole("button", { name: "Ampliar Projeto" }));
    const dialog = screen.getByRole("dialog");
    const expandedVideo = dialog.querySelector("video");
    if (!expandedVideo) throw new Error("Vídeo ampliado ausente");
    fireEvent.loadedMetadata(expandedVideo);
    expect(expandedVideo.currentTime).toBe(12);
    expect(expandedVideo.controls).toBe(false);
  });

  it("usa trilha instrumental discreta e interrompe o áudio ao pausar", () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => undefined);
    render(<PortfolioVideo src="/demo.mp4" title="Projeto" />);
    const video = document.querySelector("video");
    const audio = document.querySelector("audio");
    if (!video || !audio) throw new Error("Mídia ausente");
    fireEvent.play(video);
    expect(audio.volume).toBe(PORTFOLIO_MUSIC_VOLUME);
    expect(audio.volume).toBe(0.22);
    expect(audio.loop).toBe(true);
    expect(play.mock.instances).toContain(audio);
    fireEvent.pause(video);
    expect(pause.mock.instances).toContain(audio);
  });

  it("pausa outros vídeos inclusive fora da seção, sem pausar o atual", () => {
    const current = document.createElement("video");
    const other = document.createElement("video");
    current.dataset.portfolioVideo = "";
    other.dataset.portfolioVideo = "";
    document.body.append(current, other);
    const currentPause = vi.spyOn(current, "pause").mockImplementation(() => undefined);
    const otherPause = vi.spyOn(other, "pause").mockImplementation(() => undefined);
    pauseOtherPortfolioVideos(current);
    expect(otherPause).toHaveBeenCalledTimes(1);
    expect(currentPause).not.toHaveBeenCalled();
    current.remove(); other.remove();
  });
});