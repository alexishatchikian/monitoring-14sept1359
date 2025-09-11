/*
  # Add photo_url column to team table

  1. Changes
    - Add photo_url column to team table
    - Make photo_url nullable to support team members without photos
*/

-- Add photo_url column to team table
ALTER TABLE team
ADD COLUMN IF NOT EXISTS photo_url text;