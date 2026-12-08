-- Remove duplicate public SELECT policy on storage.objects for app-images.
-- "Public can view app-images" duplicates "Public can read app-images" (same effect).
DROP POLICY IF EXISTS "Public can view app-images" ON storage.objects;