DROP POLICY IF EXISTS "Public can read admin-owned app-images" ON storage.objects;

CREATE POLICY "Admins can read app-images"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'app-images' AND public.has_role(auth.uid(), 'admin'));