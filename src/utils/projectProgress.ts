interface Project {
  title?: string;
  project_sheet_link?: string;
  budget?: number;
  start_date?: string;
  end_date?: string;
  countries?: string[];
  cities?: string;
  continent?: string;
  beneficiaries?: number;
  short_description?: string;
  long_description?: string;
  dv1_titre?: string;
  dv2_titre?: string;
  dv3_titre?: string;
  dv4_titre?: string;
  dv5_titre?: string;
  money_spent?: number;
}

// List of all fields that contribute to project completion
const requiredFields: (keyof Project)[] = [
  'title',
  'project_sheet_link',
  'budget',
  'start_date',
  'end_date',
  'countries',
  'cities',
  'continent',
  'beneficiaries',
  'short_description',
  'long_description',
  'dv1_titre',
  'dv2_titre',
  'dv3_titre',
  'dv4_titre',
  'dv5_titre',
  'money_spent'
];

export function calculateProjectProgress(project: Project): number {
  if (!project) return 0;

  let completedFields = 0;
  const totalFields = requiredFields.length;

  // Count completed fields
  requiredFields.forEach(field => {
    const value = project[field];
    if (value !== null && value !== undefined) {
      // Special handling for arrays and strings
      if (Array.isArray(value) && value.length > 0) {
        completedFields++;
      } else if (typeof value === 'string' && value.trim() !== '') {
        completedFields++;
      } else if (typeof value === 'number') {
        completedFields++;
      }
    }
  });

  // Calculate percentage
  return Math.round((completedFields / totalFields) * 100);
}