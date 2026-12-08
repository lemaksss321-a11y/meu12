-- Bind app-images reads to the file owner: only files uploaded by an admin are readable.
DROP POLICY IF EXISTS "Public can read app-images" ON storage.objects;
CREATE POLICY "Public can read admin-owned app-images"
ON storage.objects
FOR SELECT
TO public
USING (
  bucket_id = 'app-images'
  AND owner_id IN (
    SELECT user_id::text FROM public.user_roles WHERE role = 'admin'
  )
);