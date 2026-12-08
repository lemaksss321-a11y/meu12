import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Plus, Pencil, Trash2, Upload, LogOut, Home } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type PortfolioItem = Database["public"]["Tables"]["portfolio_items"]["Row"];

const emptyForm = {
  id: "",
  title: "",
  description: "",
  category: "app" as "app" | "web" | "ia" | "sistema",
  tags: "",
  media_type: "image" as "image" | "video" | "youtube" | "iframe",
  media_url: "",
  poster_url: "",
  link: "",
  sort_order: 0,
  gallery: [] as string[],
};

// Resolve storage path OR external URL into a browsable URL (signed for 1h).
const resolvePreview = async (value: string): Promise<string> => {
  if (!value) return "";
  if (value.startsWith("http") || value.startsWith("/")) return value;
  const { data } = await supabase.storage.from("app-images").createSignedUrl(value, 3600);
  return data?.signedUrl ?? "";
};

const AdminPage = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [galleryPreviews, setGalleryPreviews] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!authLoading) {
      if (!user) navigate("/auth", { replace: true });
      else if (isAdmin) loadItems();
      else setLoading(false);
    }
  }, [user, isAdmin, authLoading, navigate]);

  // Resolve previews for gallery entries (signed URLs)
  useEffect(() => {
    (async () => {
      const missing = form.gallery.filter((p) => !galleryPreviews[p]);
      if (missing.length === 0) return;
      const entries = await Promise.all(missing.map(async (p) => [p, await resolvePreview(p)] as const));
      setGalleryPreviews((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
    })();
  }, [form.gallery, galleryPreviews]);

  const loadItems = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("portfolio_items")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setItems(data ?? []);
    setLoading(false);
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditing(false);
  };

  const uploadFile = async (file: File): Promise<string> => {
    const ext = file.name.split(".").pop();
    const path = `portfolio/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from("app-images").upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });
    if (error) throw error;
    return path;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const path = await uploadFile(file);
      setForm((f) => ({
        ...f,
        media_url: path,
        media_type: file.type.startsWith("video") ? "video" : "image",
      }));
      toast.success("Arquivo enviado. Salve o item para publicar.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erro no upload");
    } finally {
      setUploading(false);
    }
  };

  const handlePosterUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const path = await uploadFile(file);
      setForm((f) => ({ ...f, poster_url: path }));
      toast.success("Capa enviada.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erro no upload da capa");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    // Client-side validation with clear messages
    if (!form.title.trim()) return toast.error("Informe o título do projeto.");
    if (!form.description.trim()) return toast.error("Informe a descrição.");
    if (!form.media_url.trim()) {
      return toast.error(
        form.media_type === "iframe"
          ? "Cole a URL do seu app para a Live Demo."
          : form.media_type === "youtube"
          ? "Cole o link ou ID do vídeo do YouTube."
          : "Envie um arquivo ou cole uma URL da mídia."
      );
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        media_type: form.media_type,
        media_url: form.media_url.trim(),
        poster_url: form.poster_url.trim() || null,
        link: form.link.trim() || null,
        sort_order: Number.isFinite(form.sort_order) ? form.sort_order : 0,
        gallery: form.gallery,
      };
      if (editing && form.id) {
        const { error } = await supabase.from("portfolio_items").update(payload).eq("id", form.id);
        if (error) throw error;
        toast.success("Item atualizado");
      } else {
        const { error } = await supabase.from("portfolio_items").insert(payload);
        if (error) throw error;
        toast.success("Item criado");
      }
      resetForm();
      loadItems();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : JSON.stringify(err);
      console.error("Erro ao salvar item de portfólio:", err);
      toast.error(`Erro ao salvar: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: PortfolioItem) => {
    setEditing(true);
    setForm({
      id: item.id,
      title: item.title,
      description: item.description,
      category: item.category as typeof emptyForm.category,
      tags: item.tags.join(", "),
      media_type: item.media_type as typeof emptyForm.media_type,
      media_url: item.media_url,
      poster_url: item.poster_url ?? "",
      link: item.link ?? "",
      sort_order: item.sort_order,
      gallery: (item as PortfolioItem & { gallery?: string[] }).gallery ?? [],
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const paths = await Promise.all(files.map((f) => uploadFile(f)));
      setForm((f) => ({ ...f, gallery: [...f.gallery, ...paths] }));
      toast.success(`${paths.length} arquivo(s) adicionados à galeria.`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erro no upload da galeria");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeFromGallery = (idx: number) => {
    setForm((f) => ({ ...f, gallery: f.gallery.filter((_, i) => i !== idx) }));
  };

  const handleDelete = async (item: PortfolioItem) => {
    if (!confirm(`Excluir "${item.title}"?`)) return;
    // Remove all stored files (media + poster + gallery)
    const paths: string[] = [];
    if (item.media_url && !item.media_url.startsWith("http") && !item.media_url.startsWith("/")) paths.push(item.media_url);
    if (item.poster_url && !item.poster_url.startsWith("http") && !item.poster_url.startsWith("/")) paths.push(item.poster_url);
    const gallery = (item as PortfolioItem & { gallery?: string[] }).gallery ?? [];
    for (const p of gallery) if (p && !p.startsWith("http") && !p.startsWith("/")) paths.push(p);
    if (paths.length > 0) await supabase.storage.from("app-images").remove(paths);
    const { error } = await supabase.from("portfolio_items").delete().eq("id", item.id);
    if (error) return toast.error(error.message);
    toast.success("Item excluído");
    loadItems();
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#0f121c" }}>
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4" style={{ backgroundColor: "#0f121c" }}>
        <div className="glass-card rounded-2xl p-8 max-w-md text-center">
          <h1 className="font-display text-2xl font-bold text-foreground mb-2">Acesso restrito</h1>
          <p className="text-muted-foreground mb-4">
            Sua conta não tem permissão de administrador. Se você é o dono do site, o primeiro usuário cadastrado é promovido automaticamente — recarregue esta página, ou peça a um admin existente para conceder acesso.
          </p>
          <div className="flex gap-2 justify-center">
            <Button onClick={signOut} variant="outline"><LogOut className="w-4 h-4 mr-2" />Sair</Button>
            <Button asChild><Link to="/"><Home className="w-4 h-4 mr-2" />Início</Link></Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4" style={{ backgroundColor: "#0f121c" }}>
      <div className="container mx-auto max-w-5xl">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">Administração do Portfólio</h1>
            <p className="text-sm text-muted-foreground mt-1">Envie vídeos ou imagens dos seus aplicativos.</p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm"><Link to="/"><Home className="w-4 h-4 mr-2" />Site</Link></Button>
            <Button onClick={signOut} variant="outline" size="sm"><LogOut className="w-4 h-4 mr-2" />Sair</Button>
          </div>
        </header>

        {/* FORM */}
        <form onSubmit={handleSave} className="glass-card rounded-2xl p-6 mb-10 space-y-4">
          <h2 className="font-display text-xl font-semibold text-foreground">
            {editing ? "Editar item" : "Novo item"}
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Título</Label>
              <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <Label>Categoria</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v as typeof form.category })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="app">Aplicativo</SelectItem>
                  <SelectItem value="web">Site / Web</SelectItem>
                  <SelectItem value="ia">Agente / IA</SelectItem>
                  <SelectItem value="sistema">Sistema</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Descrição</Label>
            <Textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Tags (separadas por vírgula)</Label>
              <Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="React, Node, IA" />
            </div>
            <div>
              <Label>Link externo (opcional)</Label>
              <Input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://..." />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label>Tipo de mídia</Label>
              <Select value={form.media_type} onValueChange={(v) => setForm({ ...form, media_type: v as typeof form.media_type })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="image">Imagem</SelectItem>
                  <SelectItem value="video">Vídeo</SelectItem>
                  <SelectItem value="youtube">YouTube</SelectItem>
                  <SelectItem value="iframe">Live Demo (App interativo)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Label>
                {form.media_type === "youtube"
                  ? "URL ou ID do YouTube"
                  : form.media_type === "iframe"
                  ? "URL do app (para demonstração interativa)"
                  : "Arquivo (upload) ou URL"}
              </Label>
              <Input
                value={form.media_url}
                onChange={(e) => setForm({ ...form, media_url: e.target.value })}
                placeholder={
                  form.media_type === "youtube"
                    ? "dQw4w9WgXcQ ou https://youtube.com/..."
                    : form.media_type === "iframe"
                    ? "https://seu-app.com"
                    : "cole uma URL, ou envie um arquivo abaixo"
                }
              />
            </div>
          </div>

          {form.media_type !== "youtube" && form.media_type !== "iframe" && (
            <div>
              <Label className="flex items-center gap-2 cursor-pointer">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-primary/50 hover:bg-primary/10 transition-colors">
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {uploading ? "Enviando..." : "Enviar imagem ou vídeo"}
                </span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={handleFileUpload}
                />
              </Label>
              <p className="text-xs text-muted-foreground mt-2">
                Aceita imagens (jpg, png, webp, gif) e vídeos (mp4, webm).
              </p>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Capa / Thumbnail (opcional)</Label>
              <div className="flex items-center gap-3 mt-1">
                <label className="cursor-pointer">
                  <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-primary/50 hover:bg-primary/10 transition-colors text-sm">
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    {form.poster_url ? "Trocar capa" : "Enviar capa"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={handlePosterUpload}
                  />
                </label>
                {form.poster_url && (
                  <button
                    type="button"
                    className="text-xs text-muted-foreground hover:text-destructive underline"
                    onClick={() => setForm({ ...form, poster_url: "" })}
                  >
                    Remover
                  </button>
                )}
              </div>
              <Input
                className="mt-2"
                value={form.poster_url}
                onChange={(e) => setForm({ ...form, poster_url: e.target.value })}
                placeholder="ou cole uma URL de imagem"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Recomendado para Live Demo e vídeos — aparece como miniatura no portfólio.
              </p>
            </div>
            <div>
              <Label>Ordem de exibição</Label>
              <Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
              <p className="text-xs text-muted-foreground mt-1">Menor número aparece primeiro.</p>
            </div>
          </div>

          {/* GALLERY */}
          <div>
            <Label>Galeria (múltiplas imagens/vídeos — usuário navega com setas)</Label>
            <div className="mt-2">
              <label className="cursor-pointer inline-flex">
                <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-primary/50 hover:bg-primary/10 transition-colors text-sm">
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  Adicionar à galeria
                </span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  className="hidden"
                  disabled={uploading}
                  onChange={handleGalleryUpload}
                />
              </label>
            </div>
            {form.gallery.length > 0 && (
              <div className="mt-3 grid grid-cols-3 md:grid-cols-5 gap-3">
                {form.gallery.map((path, idx) => {
                  const preview = galleryPreviews[path] ?? "";
                  const isVideo = /\.(mp4|webm|mov|m4v)$/i.test(path);
                  return (
                    <div key={path + idx} className="relative group rounded-lg overflow-hidden border border-border aspect-square bg-muted/30">
                      {preview ? (
                        isVideo ? (
                          <video src={preview} className="w-full h-full object-cover" muted playsInline />
                        ) : (
                          <img src={preview} alt="" className="w-full h-full object-cover" />
                        )
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeFromGallery(idx)}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-destructive/90 text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                        title="Remover"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-2">
              A galeria aparece no modal do projeto com botões para passar (‹ ›).
            </p>
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={saving} className="bg-gradient-primary">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : editing ? "Atualizar" : <><Plus className="w-4 h-4 mr-2" />Criar</>}
            </Button>
            {editing && (
              <Button type="button" variant="outline" onClick={resetForm}>Cancelar</Button>
            )}
          </div>
        </form>

          {/* LIST */}
        <h2 className="font-display text-xl font-semibold text-foreground mb-4">
          Itens publicados ({items.length})
        </h2>
        <div className="grid gap-3">
          {items.length === 0 && (
            <p className="text-muted-foreground text-sm">Nenhum item ainda. Crie o primeiro acima.</p>
          )}
          {items.map((item) => (
            <div key={item.id} className="glass-card rounded-xl p-4 flex items-center gap-4">
              <div className="w-16 h-16 rounded-lg bg-muted/30 shrink-0 flex items-center justify-center text-xs text-muted-foreground uppercase">
                {item.media_type}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground truncate">{item.title}</p>
                <p className="text-xs text-muted-foreground truncate">{item.description}</p>
                <p className="text-[10px] text-muted-foreground/70 truncate mt-1">{item.media_url}</p>
              </div>
              <div className="flex gap-1">
                <Button size="icon" variant="outline" onClick={() => handleEdit(item)}><Pencil className="w-4 h-4" /></Button>
                <Button size="icon" variant="outline" onClick={() => handleDelete(item)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
