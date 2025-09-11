/*
  # Add organization field to auth.users table
  
  1. Changes
    - Add organization field to auth.users table
    - Add check constraint to ensure valid organization values
    - Update existing user metadata to include organization field
*/

-- Add organization field to auth.users
ALTER TABLE auth.users
ADD COLUMN IF NOT EXISTS organization text;

-- Add check constraint to ensure valid organization values
ALTER TABLE auth.users
ADD CONSTRAINT valid_organization CHECK (
  organization IS NULL OR length(organization) >= 2
);

-- Update existing users to include organization from metadata if available
UPDATE auth.users
SET organization = (raw_user_meta_data->>'organization_name')
WHERE raw_user_meta_data->>'organization_name' IS NOT NULL;