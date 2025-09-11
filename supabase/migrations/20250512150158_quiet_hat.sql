/*
  # Update storage configuration for project images
  
  1. Changes
    - Create storage bucket for project images if not exists
    - Add proper RLS policies for image access and management
    - Add indexes for better performance
    - Update bucket configuration for public access

  2. Security
    - Enable RLS on bucket
    - Add policies for public access to images
    - Add policies for authenticated users to manage images
*/

-- Create storage bucket for project images if not exists
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM storage.buckets WHERE id = 'project-images'
    ) THEN
        INSERT INTO storage.buckets (id, name, public)
        VALUES ('project-images', 'project-images', true);
    END IF;
END $$;

-- Enable RLS on the bucket
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own images" ON storage.objects;

-- Create new policies
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
TO public
USING ( bucket_id = 'project-images' );

CREATE POLICY "Authenticated users can upload images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'project-images' AND
    auth.uid() = owner
);

CREATE POLICY "Users can delete own images"
ON storage.objects FOR DELETE
TO authenticated
USING (
    bucket_id = 'project-images' AND
    auth.uid() = owner
);

-- Update projects table if needed
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'projects' 
        AND column_name = 'images'
    ) THEN
        ALTER TABLE projects
        ADD COLUMN images text[] DEFAULT ARRAY[]::text[];
        
        CREATE INDEX IF NOT EXISTS idx_projects_images 
        ON projects USING gin (images);
    END IF;
END $$;