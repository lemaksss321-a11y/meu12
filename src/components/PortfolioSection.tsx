import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ExternalLink,
  Play,
  Brain,
  Globe,
  Smartphone,
  LayoutGrid,
  Image as ImageIcon,
  Loader2,
  MonitorPlay,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import PortfolioVideo from "@/components/PortfolioVideo";

type PortfolioItem = Database["public"]["Tables"]["portfolio_items"]["Row"];
export type PortfolioCategory = "app" | "web" | "ia" | "sistema";

const categories: { value: PortfolioCategory | "all"; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "app", label: "Aplicativos" },
  { value: "web", label: "Sites & Web" },
  { value: "ia", label: "Agentes & IA" },
  { value: "sistema", label: "Sistemas" },
];

const categoryIcon: Record<string, React.ElementType> = {
  app: Smartphone,
  web: Globe,
  ia: Brain,
  sistema: LayoutGrid,
};

/** Resolve a storage path or URL to a usable URL. */
const resolveUrl = async (value: string | null | undefined): Promise<string> => {
  if (!value) return "";
  if (value.startsWith("http") || value.startsWith("/")) return value;
  const { data } = await supabase.storage
    .from("app-images")
    .createSignedUrl(value, 60 * 60);
  return data?.signedUrl ?? "";
};

/** Resolve a media_url to a usable URL (external URL, YouTube ID, or storage path). */
const resolveMediaUrl = async (item: PortfolioItem): Promise<string> => {
  if (!item.media_url) return "";
  if (item.media_type === "youtube") return item.media_url; // treated as ID
  return resolveUrl(item.media_url);
};

const getYoutubeId = (input: string): string => {
  if (!input.includes("http") && !input.includes("/")) return input;
  try {
    const url = new URL(input);
    if (url.hostname.includes("youtu.be")) return url.pathname.slice(1);
    const v = url.searchParams.get("v");
    if (v) return v;
    return url.pathname.split("/").filter(Boolean).pop() ?? input;
  } catch {
    return input;
  }
};

const MediaThumb = ({ item, url, posterUrl }: { item: PortfolioItem; url: string; posterUrl: string }) => {
  if (item.media_type === "video") {
    return (
      <>
        {posterUrl ? (
          <img src={posterUrl} alt={item.title} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <video src={url} className="w-full h-full object-cover" muted playsInline preload="metadata" />
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/20 transition">
          <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center shadow-xl">
            <Play className="w-6 h-6 text-primary-foreground ml-1" fill="currentColor" />
          </div>
        </div>
      </>
    );
  }
  if (item.media_type === "youtube") {
    const id = getYoutubeId(item.media_url);
    return (
      <>
        <img
          src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`}
          alt={item.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/20 transition">
          <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center shadow-xl">
            <Play className="w-6 h-6 text-primary-foreground ml-1" fill="currentColor" />
          </div>
        </div>
      </>
    );
  }
  if (item.media_type === "iframe") {
    return (
      <>
        {posterUrl ? (
          <img src={posterUrl} alt={item.title} className="w-full h-full object-cover" loading="lazy" />

        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 via-background to-primary/5 flex items-center justify-center">
            <MonitorPlay className="w-14 h-14 text-primary/70" />
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/20 transition">
          <div className="px-4 py-2 rounded-full bg-primary/90 text-primary-foreground font-body text-xs font-semibold uppercase tracking-widest shadow-xl">
            Live Demo
          </div>
        </div>
      </>
    );
  }
  return url ? (
    <img src={url} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy" />
  ) : (
    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
      <ImageIcon className="w-10 h-10" />
    </div>
  );
};

const PortfolioSection = () => {
  const [active, setActive] = useState<PortfolioCategory | "all">("all");
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [posters, setPosters] = useState<Record<string, string>>({});
  const [galleryUrls, setGalleryUrls] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [openItem, setOpenItem] = useState<PortfolioItem | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("portfolio_items")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      const list = data ?? [];
      setItems(list);
      const [mediaEntries, posterEntries, galleryEntries] = await Promise.all([
        Promise.all(list.map(async (i) => [i.id, await resolveMediaUrl(i)] as const)),
        Promise.all(list.map(async (i) => [i.id, await resolveUrl(i.poster_url)] as const)),
        Promise.all(
          list.map(async (i) => {
            const g = (i as PortfolioItem & { gallery?: string[] }).gallery ?? [];
            const resolved = await Promise.all(g.map((p) => resolveUrl(p)));
            return [i.id, resolved.filter(Boolean)] as const;
          })
        ),
      ]);
      setUrls(Object.fromEntries(mediaEntries));
      setPosters(Object.fromEntries(posterEntries));
      setGalleryUrls(Object.fromEntries(galleryEntries));
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    setSlideIdx(0);
  }, [openItem]);

  const filtered = useMemo(
    () => (active === "all" ? items : items.filter((p) => p.category === active)),
    [active, items]
  );

  const stats = useMemo(
    () => ({
      total: items.length,
      apps: items.filter((p) => p.category === "app").length,
      ia: items.filter((p) => p.category === "ia").length,
      web: items.filter((p) => p.category === "web").length,
    }),
    [items]
  );

  const openUrl = openItem ? urls[openItem.id] ?? "" : "";
  const openGallery = openItem ? galleryUrls[openItem.id] ?? [] : [];

  return (
    <section id="portfolio" className="py-24 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/10 to-background" />
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="font-body text-sm text-primary tracking-widest uppercase">Painel de Demonstração</span>
          <h2 className="font-display text-3xl md:text-5xl font-bold mt-3 mb-4 text-foreground">
            Portfólio <span className="text-gradient">Virtual</span>
          </h2>
          <p className="font-body text-muted-foreground max-w-2xl mx-auto">
            Aplicativos, sistemas e sites desenvolvidos pela LM CODE.
          </p>
        </motion.div>

        <div className="glass-card rounded-2xl p-4 md:p-6 mb-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Projetos", value: stats.total, icon: LayoutGrid },
            { label: "Aplicativos", value: stats.apps, icon: Smartphone },
            { label: "Agentes IA", value: stats.ia, icon: Brain },
            { label: "Sites & Web", value: stats.web, icon: Globe },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center shrink-0">
                <s.icon size={18} className="text-primary-foreground" />
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-gradient leading-none">{s.value}</div>
                <div className="font-body text-xs text-muted-foreground mt-1">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {categories.map((cat) => {
            const isActive = active === cat.value;
            return (
              <button
                key={cat.value}
                onClick={() => setActive(cat.value)}
                className={`font-body text-sm px-4 py-2 rounded-full border transition-all duration-300 ${
                  isActive
                    ? "bg-gradient-primary text-primary-foreground border-transparent shadow-lg"
                    : "border-border text-muted-foreground hover:text-foreground hover:border-primary/40"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 glass-card rounded-2xl">
            <p className="font-body text-muted-foreground">
              Nenhum projeto {active === "all" ? "publicado" : "nesta categoria"} ainda.
            </p>
            <p className="font-body text-xs text-muted-foreground/70 mt-2">
              Adicione seus vídeos e imagens no painel administrativo.
            </p>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filtered.map((project, i) => {
                const Icon = categoryIcon[project.category] ?? LayoutGrid;
                return (
                  <motion.article
                    layout
                    key={project.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.4 } }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    whileHover={{ y: -8 }}
                    onClick={project.media_type === "video" ? undefined : () => setOpenItem(project)}
                    className={`glass-card rounded-lg overflow-hidden group hover:border-primary/40 transition-all duration-300 flex flex-col text-left ${project.media_type === "video" ? "" : "cursor-pointer"}`}
                  >
                    <div className={`relative overflow-hidden bg-muted/30 ${project.media_type === "video" ? "" : "h-48"}`}>
                      {project.media_type === "video" ? (
                        <PortfolioVideo src={urls[project.id] ?? ""} poster={posters[project.id]} title={project.title} />
                      ) : (
                        <MediaThumb item={project} url={urls[project.id] ?? ""} posterUrl={posters[project.id] ?? ""} />
                      )}
                      <div className="absolute top-3 left-3 text-[10px] font-body uppercase tracking-widest px-2.5 py-1 rounded-full bg-background/70 backdrop-blur border border-border/50 text-muted-foreground z-10">
                        {categories.find((c) => c.value === project.category)?.label ?? project.category}
                      </div>
                      <div className="absolute top-3 right-3 w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center shadow-lg z-10">
                        <Icon size={18} className="text-primary-foreground" />
                      </div>
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="font-display text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                        {project.title}
                      </h3>
                      <p className="font-body text-sm text-muted-foreground leading-relaxed mb-4 flex-1">
                        {project.description}
                      </p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {project.tags.map((tag) => (
                          <span key={tag} className="text-xs font-body px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                            {tag}
                          </span>
                        ))}
                      </div>
                      {project.media_type !== "video" && <span className="inline-flex items-center justify-center gap-2 font-body text-sm font-semibold text-primary-foreground bg-gradient-primary px-4 py-2.5 rounded-lg">
                        {project.media_type === "iframe" ? (
                          <>
                            <MonitorPlay size={14} />
                            Visualizar App
                          </>
                        ) : (
                          <>
                            <Play size={14} fill="currentColor" />
                            Ver demonstração
                          </>
                        )}
                      </span>}
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Media viewer modal */}
      <Dialog open={!!openItem} onOpenChange={(o) => !o && setOpenItem(null)}>
        <DialogContent className={`p-0 overflow-hidden bg-card border-border ${openItem?.media_type === "iframe" ? "max-w-6xl" : "max-w-4xl"}`}>
          {openItem && (
            <>
              {openItem.media_type === "iframe" ? (
                <div className="bg-gradient-to-br from-primary/10 via-background to-primary/5 p-4 md:p-6">
                  <div className="mx-auto rounded-2xl overflow-hidden border border-primary/30 shadow-[0_0_60px_hsl(var(--primary)/0.3)] bg-black">
                    <div className="flex items-center gap-1.5 px-4 py-2 bg-muted/40 border-b border-border/50">
                      <span className="w-3 h-3 rounded-full bg-red-500/70" />
                      <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
                      <span className="w-3 h-3 rounded-full bg-green-500/70" />
                      <span className="ml-3 text-[11px] font-mono text-muted-foreground truncate">
                        {openItem.media_url}
                      </span>
                    </div>
                    <iframe
                      src={openItem.media_url}
                      title={openItem.title}
                      className="w-full h-[70vh] bg-white"
                      sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
                      loading="lazy"
                    />
                  </div>
                </div>
              ) : (
                (() => {
                  const slides: { type: "video" | "image" | "youtube"; src: string }[] = [];
                  if (openItem.media_type === "youtube") {
                    slides.push({ type: "youtube", src: getYoutubeId(openItem.media_url) });
                  } else if (openUrl) {
                    slides.push({ type: openItem.media_type === "video" ? "video" : "image", src: openUrl });
                  }
                  for (const g of openGallery) {
                    slides.push({ type: /\.(mp4|webm|mov|m4v)(\?|$)/i.test(g) ? "video" : "image", src: g });
                  }
                  const idx = Math.min(slideIdx, Math.max(0, slides.length - 1));
                  const current = slides[idx];
                  return (
                    <div className="relative aspect-video bg-black w-full">
                      {current?.type === "video" && (
                        <PortfolioVideo key={current.src} src={current.src} title={openItem.title} />
                      )}
                      {current?.type === "youtube" && (
                        <iframe
                          src={`https://www.youtube.com/embed/${current.src}?autoplay=1`}
                          title={openItem.title}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      )}
                      {current?.type === "image" && (
                        <img src={current.src} alt={openItem.title} className="w-full h-full object-contain" />
                      )}
                      {slides.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setSlideIdx((i) => (i - 1 + slides.length) % slides.length)}
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/70 hover:bg-background text-foreground flex items-center justify-center backdrop-blur border border-border shadow-lg z-10"
                            aria-label="Anterior"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSlideIdx((i) => (i + 1) % slides.length)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/70 hover:bg-background text-foreground flex items-center justify-center backdrop-blur border border-border shadow-lg z-10"
                            aria-label="Próximo"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                            {slides.map((_, i) => (
                              <button
                                key={i}
                                onClick={() => setSlideIdx(i)}
                                className={`w-2 h-2 rounded-full transition ${i === idx ? "bg-primary w-6" : "bg-background/60 hover:bg-background"}`}
                                aria-label={`Slide ${i + 1}`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })()
              )}
              <div className="p-6">
                <DialogTitle className="font-display text-2xl text-foreground">{openItem.title}</DialogTitle>
                <DialogDescription className="mt-2 text-muted-foreground">
                  {openItem.description}
                </DialogDescription>
                <div className="flex flex-wrap gap-2 mt-4">
                  {openItem.tags.map((tag) => (
                    <span key={tag} className="text-xs font-body px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                      {tag}
                    </span>
                  ))}
                </div>
                {openItem.link && (
                  <a
                    href={openItem.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-4 font-body text-sm font-semibold text-primary-foreground bg-gradient-primary px-4 py-2.5 rounded-lg hover:opacity-90"
                  >
                    <ExternalLink size={14} />
                    Abrir projeto
                  </a>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default PortfolioSection;
