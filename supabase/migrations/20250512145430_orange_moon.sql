/*
  # Add images field to projects table

  1. Changes
    - Add images text[] column to projects table for storing image URLs
    - Create storage bucket for project images
    - Add index for better performance on images array
*/

-- Add images array column
ALTER TABLE projects
ADD COLUMN IF NOT EXISTS images text[] DEFAULT ARRAY[]::text[];

-- Add index for better performance
CREATE INDEX IF NOT EXISTS idx_projects_images ON projects USING gin (images);

-- Create storage bucket for project images
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-images', 'project-images', true)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on the bucket
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
TO public
USING ( bucket_id = 'project-images' );

-- Allow authenticated users to upload images
CREATE POLICY "Authenticated users can upload images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'project-images' AND
  auth.uid() = owner
);

-- Allow users to delete their own images
CREATE POLICY "Users can delete own images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'project-images' AND
  auth.uid() = owner
);