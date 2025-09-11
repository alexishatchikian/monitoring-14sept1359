/*
  # Add NGO field to users table

  1. Changes
    - Add NGO text column to auth.users table
    - Add check constraint to ensure valid NGO values
*/

-- Add NGO field to auth.users
ALTER TABLE auth.users
ADD COLUMN IF NOT EXISTS ngo text;

-- Add check constraint to ensure valid NGO values
ALTER TABLE auth.users
ADD CONSTRAINT valid_ngo CHECK (
  ngo IS NULL OR length(ngo) >= 2
);