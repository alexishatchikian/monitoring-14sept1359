/*
  # Update project access policies
  
  1. Changes
    - Drop and recreate policies for authenticated users
    - Add policy for public access to specific organization's projects
    - Add existence check before creating policies
*/

-- First, drop existing policies
DROP POLICY IF EXISTS "Users can read own projects" ON projects;
DROP POLICY IF EXISTS "Users can create projects" ON projects;
DROP POLICY IF EXISTS "Users can update own projects" ON projects;
DROP POLICY IF EXISTS "Users can delete own projects" ON projects;
DROP POLICY IF EXISTS "Public access to specific organization projects" ON projects;

-- Create new policies
CREATE POLICY "Users can read own projects"
  ON projects
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id 
    AND organization_id::text = (auth.jwt() -> 'user_metadata' ->> 'organization_id')
  );

CREATE POLICY "Users can create projects"
  ON projects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id 
    AND organization_id::text = (auth.jwt() -> 'user_metadata' ->> 'organization_id')
  );

CREATE POLICY "Users can update own projects"
  ON projects
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id 
    AND organization_id::text = (auth.jwt() -> 'user_metadata' ->> 'organization_id')
  );

CREATE POLICY "Users can delete own projects"
  ON projects
  FOR DELETE
  TO authenticated
  USING (
    auth.uid() = user_id 
    AND organization_id::text = (auth.jwt() -> 'user_metadata' ->> 'organization_id')
  );

-- Add new policy for public access to specific organization's projects
CREATE POLICY "Public access to specific organization projects"
  ON projects
  FOR SELECT
  TO anon
  USING (
    organization_id = '19e61ab1-9eae-42e6-a00d-c989237bd32b'
    AND is_online = true
  );