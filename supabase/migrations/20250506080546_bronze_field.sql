/*
  # Add user invites table and functions

  1. New Tables
    - `user_invites`
      - `id` (uuid, primary key)
      - `email` (text, unique)
      - `organization_id` (uuid, foreign key)
      - `invited_by` (uuid, foreign key)
      - `created_at` (timestamptz)
      - `expires_at` (timestamptz)

  2. Security
    - Enable RLS on user_invites table
    - Add policies for authenticated users
*/

CREATE TABLE IF NOT EXISTS user_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  organization_id uuid REFERENCES organisations(id) ON DELETE CASCADE,
  invited_by uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '24 hours')
);

ALTER TABLE user_invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage invites for their organization"
  ON user_invites
  USING (
    organization_id::text = (auth.jwt() -> 'user_metadata' ->> 'organization_id')
  );

-- Function to create a new user with organization
CREATE OR REPLACE FUNCTION create_org_user(
  user_email text,
  user_password text,
  org_id uuid
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_user_id uuid;
  result json;
BEGIN
  -- Create the user in auth.users
  INSERT INTO auth.users (
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change_token_new,
    recovery_token
  )
  VALUES (
    '00000000-0000-0000-0000-000000000000',
    user_email,
    crypt(user_password, gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    json_build_object(
      'organization_id', org_id,
      'organization_name', (SELECT name FROM organisations WHERE id = org_id)
    ),
    now(),
    now(),
    encode(gen_random_bytes(32), 'base64'),
    encode(gen_random_bytes(32), 'base64'),
    encode(gen_random_bytes(32), 'base64')
  )
  RETURNING id INTO new_user_id;

  -- Delete the invite
  DELETE FROM user_invites WHERE email = user_email;

  -- Return success response
  result := json_build_object(
    'user_id', new_user_id,
    'email', user_email,
    'organization_id', org_id
  );
  
  RETURN result;
END;
$$;