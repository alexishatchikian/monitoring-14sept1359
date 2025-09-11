/*
  # Add NGOA field to auth.users table

  1. Changes
    - Add NGOA text column to auth.users table
    - Add length validation constraint
*/

-- Add NGOA field to auth.users
ALTER TABLE auth.users
ADD COLUMN IF NOT EXISTS ngoa text;

-- Add check constraint to ensure valid NGOA values
ALTER TABLE auth.users
ADD CONSTRAINT valid_ngoa CHECK (
  ngoa IS NULL OR length(ngoa) >= 2
);