/*
  # Allow any authenticated user to edit project data

  1. Changes
    - Relax project table policies to allow all authenticated users to read and update any project
    - Relax policies on related tables so any authenticated user can manage project data
*/

-- Update projects policies
DROP POLICY IF EXISTS "Users can read own projects" ON projects;
DROP POLICY IF EXISTS "Users can update own projects" ON projects;

CREATE POLICY "Authenticated users can read projects"
  ON projects
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update projects"
  ON projects
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Update key_milestones policies
DROP POLICY IF EXISTS "Users can manage their project milestones" ON key_milestones;

CREATE POLICY "Authenticated users can manage project milestones"
  ON key_milestones
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Update resources policies
DROP POLICY IF EXISTS "Users can manage their project resources" ON resources;

CREATE POLICY "Authenticated users can manage project resources"
  ON resources
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Update team policies
DROP POLICY IF EXISTS "Users can manage their project team" ON team;

CREATE POLICY "Authenticated users can manage project team"
  ON team
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Update photos_projet policies
DROP POLICY IF EXISTS "Users can manage their project photos" ON photos_projet;

CREATE POLICY "Authenticated users can manage project photos"
  ON photos_projet
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Update press policies
DROP POLICY IF EXISTS "Users can manage their project press links" ON press;

CREATE POLICY "Authenticated users can manage project press links"
  ON press
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Update social_media_posts policies
DROP POLICY IF EXISTS "Users can read their project's social media posts" ON social_media_posts;
DROP POLICY IF EXISTS "Users can insert social media posts for their projects" ON social_media_posts;
DROP POLICY IF EXISTS "Users can update their project's social media posts" ON social_media_posts;
DROP POLICY IF EXISTS "Users can delete their project's social media posts" ON social_media_posts;

CREATE POLICY "Authenticated users can manage social media posts"
  ON social_media_posts
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

