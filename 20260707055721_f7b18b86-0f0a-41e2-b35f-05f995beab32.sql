
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;

CREATE TABLE IF NOT EXISTS public.portfolio_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'app',
  tags TEXT[] NOT NULL DEFAULT '{}',
  media_type TEXT NOT NULL DEFAULT 'image',
  media_url TEXT NOT NULL DEFAULT '',
  poster_url TEXT,
  link TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT portfolio_items_category_check CHECK (category IN ('app','web','ia','sistema')),
  CONSTRAINT portfolio_items_media_type_check CHECK (media_type IN ('image','video','youtube'))
);

GRANT SELECT ON public.portfolio_items TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.portfolio_items TO authenticated;
GRANT ALL ON public.portfolio_items TO service_role;

ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view portfolio items" ON public.portfolio_items;
CREATE POLICY "Anyone can view portfolio items" ON public.portfolio_items FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can insert portfolio items" ON public.portfolio_items;
CREATE POLICY "Admins can insert portfolio items" ON public.portfolio_items FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can update portfolio items" ON public.portfolio_items;
CREATE POLICY "Admins can update portfolio items" ON public.portfolio_items FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can delete portfolio items" ON public.portfolio_items;
CREATE POLICY "Admins can delete portfolio items" ON public.portfolio_items FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

DROP TRIGGER IF EXISTS portfolio_items_set_updated_at ON public.portfolio_items;
CREATE TRIGGER portfolio_items_set_updated_at BEFORE UPDATE ON public.portfolio_items FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP POLICY IF EXISTS "Public can read app-images" ON storage.objects;
CREATE POLICY "Public can read app-images" ON storage.objects FOR SELECT USING (bucket_id = 'app-images');

DROP POLICY IF EXISTS "Admins can upload to app-images" ON storage.objects;
CREATE POLICY "Admins can upload to app-images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'app-images' AND public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can update app-images" ON storage.objects;
CREATE POLICY "Admins can update app-images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'app-images' AND public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can delete app-images" ON storage.objects;
CREATE POLICY "Admins can delete app-images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'app-images' AND public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.claim_first_admin()
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN FALSE; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (auth.uid(), 'admin') ON CONFLICT DO NOTHING;
    RETURN TRUE;
  END IF;
  RETURN FALSE;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.claim_first_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_first_admin() TO authenticated;
