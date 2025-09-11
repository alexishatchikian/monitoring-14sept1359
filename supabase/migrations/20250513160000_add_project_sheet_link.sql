/*
  # Add project_sheet_link column to projects table

  1. Changes
    - add column `project_sheet_link` to `projects` table
*/

ALTER TABLE projects
ADD COLUMN IF NOT EXISTS project_sheet_link text;
