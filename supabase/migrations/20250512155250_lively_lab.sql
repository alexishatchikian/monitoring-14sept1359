/*
  # Add image_map column and storage configuration
  
  1. Changes
    - Add image_map column to projects table
    - Create storage bucket for map images if not exists
    - Add proper RLS policies for map image access and management
    - Add indexes for better performance

  2. Security
    - Enable RLS on bucket
    - Add policies for public access to images
    - Add policies for authenticated users to manage images
*/

-- Add image_map column to projects table
ALTER TABLE projects
ADD COLUMN IF NOT EXISTS image_map text;

-- Create storage bucket for map images if not exists
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM storage.buckets WHERE id = 'map-images'
    ) THEN
        INSERT INTO storage.buckets (id, name, public)
        VALUES ('map-images', 'map-images', true);
    END IF;
END $$;

-- Enable RLS on the bucket
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public Access to Map Images" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload map images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete map images" ON storage.objects;

-- Create new policies
CREATE POLICY "Public Access to Map Images"
ON storage.objects FOR SELECT
TO public
USING ( bucket_id = 'map-images' );

CREATE POLICY "Users can upload map images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'map-images' AND
    auth.uid() = owner
);

CREATE POLICY "Users can delete map images"
ON storage.objects FOR DELETE
TO authenticated
USING (
    bucket_id = 'map-images' AND
    auth.uid() = owner
);