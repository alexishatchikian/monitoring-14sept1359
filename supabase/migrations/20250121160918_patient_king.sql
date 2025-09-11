/*
  # Add Social Media Posts Table

  1. New Tables
    - `social_media_posts`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key to projects)
      - `date_publication` (timestamptz)
      - `picture_rs` (text)
      - `description` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `social_media_posts` table
    - Add policies for authenticated users to manage their project's posts
*/

-- Create social_media_posts table
CREATE TABLE IF NOT EXISTS social_media_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  date_publication timestamptz NOT NULL,
  picture_rs text,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE social_media_posts ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can read their project's social media posts"
  ON social_media_posts
  FOR SELECT
  TO authenticated
  USING (
    project_id IN (
      SELECT id FROM projects 
      WHERE user_id = auth.uid() 
      AND organization_id::text = (auth.jwt() -> 'user_metadata' ->> 'organization_id')
    )
  );

CREATE POLICY "Users can insert social media posts for their projects"
  ON social_media_posts
  FOR INSERT
  TO authenticated
  WITH CHECK (
    project_id IN (
      SELECT id FROM projects 
      WHERE user_id = auth.uid() 
      AND organization_id::text = (auth.jwt() -> 'user_metadata' ->> 'organization_id')
    )
  );

CREATE POLICY "Users can update their project's social media posts"
  ON social_media_posts
  FOR UPDATE
  TO authenticated
  USING (
    project_id IN (
      SELECT id FROM projects 
      WHERE user_id = auth.uid() 
      AND organization_id::text = (auth.jwt() -> 'user_metadata' ->> 'organization_id')
    )
  );

CREATE POLICY "Users can delete their project's social media posts"
  ON social_media_posts
  FOR DELETE
  TO authenticated
  USING (
    project_id IN (
      SELECT id FROM projects 
      WHERE user_id = auth.uid() 
      AND organization_id::text = (auth.jwt() -> 'user_metadata' ->> 'organization_id')
    )
  );

-- Add indexes for better performance
CREATE INDEX social_media_posts_project_id_idx ON social_media_posts(project_id);
CREATE INDEX social_media_posts_date_publication_idx ON social_media_posts(date_publication);