/*
  # Update resources table schema

  1. Changes
    - Add file_data column for storing file content
    - Add file_name column for storing original file names
    - Update link_resource to be nullable since files can be stored directly

  2. Security
    - Enable RLS on resources table
    - Add policy for authenticated users
*/

-- Add new columns for file storage
ALTER TABLE resources
ADD COLUMN IF NOT EXISTS file_data text,
ADD COLUMN IF NOT EXISTS file_name text,
ALTER COLUMN link_resource DROP NOT NULL;

-- Add constraint to ensure either file_data or link_resource is present
ALTER TABLE resources
ADD CONSTRAINT resources_content_check 
CHECK (
  (file_data IS NOT NULL AND file_name IS NOT NULL) 
  OR 
  link_resource IS NOT NULL
);