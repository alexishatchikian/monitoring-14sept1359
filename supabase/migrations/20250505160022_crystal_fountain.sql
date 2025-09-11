/*
  # Update cities field to support multiple values
  
  1. Changes
    - Change cities column type from text to text[] in projects table
    - Migrate existing single city values to arrays
    - Add index for better performance on cities column
*/

-- First, create a temporary column to store the array values
ALTER TABLE projects 
ADD COLUMN cities_array text[];

-- Copy existing single city values into arrays
UPDATE projects 
SET cities_array = ARRAY[cities]
WHERE cities IS NOT NULL;

-- Drop the old column and rename the new one
ALTER TABLE projects 
DROP COLUMN cities,
ADD COLUMN cities text[] DEFAULT ARRAY[]::text[];

-- Copy data from temporary column
UPDATE projects 
SET cities = cities_array
WHERE cities_array IS NOT NULL;

-- Drop temporary column
ALTER TABLE projects 
DROP COLUMN cities_array;

-- Add index for better performance
CREATE INDEX idx_projects_cities ON projects USING gin (cities);