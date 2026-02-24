CREATE POLICY "Allow anonymous avatar upload for registration"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = 'registration'
);