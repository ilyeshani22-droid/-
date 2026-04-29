
import { Vaccination } from './types';

export const ALGERIAN_VACCINATION_SCHEDULE: Vaccination[] = [
  { id: '1', name: 'BCG + Hep B1', targetAge: 0, status: 'completed', dateAdministered: '2023-10-15', description: 'السل والتهاب الكبد ب' },
  { id: '2', name: 'Pentavalent 1 + Polio 1 + PCV 1', targetAge: 2, status: 'completed', dateAdministered: '2023-12-15', description: 'الخماسي، الشلل، والمكورات الرئوية' },
  { id: '3', name: 'Pentavalent 2 + Polio 2 + PCV 2', targetAge: 4, status: 'completed', dateAdministered: '2024-02-15', description: 'الجرعة الثانية' },
  { id: '4', name: 'Pentavalent 3 + Polio 3 + PCV 3', targetAge: 6, status: 'completed', dateAdministered: '2024-04-15', description: 'الجرعة الثالثة' },
  { id: '5', name: 'MMR 1 (الحصبة، النكاف، الحصبة الألمانية)', targetAge: 11, status: 'pending', description: 'الجرعة الأولى من اللقاح الثلاثي الفيروسي' },
  { id: '6', name: 'MMR 2 + DTP Booster', targetAge: 18, status: 'pending', description: 'الجرعة الثانية والمدعمة' }
];

// WHO growth reference (Median and SD) for Boys 0-24 months
export const WHO_GROWTH_REFERENCE_WEIGHT = [
  { month: 0, weight: 3.3, sd: 0.43 }, { month: 2, weight: 5.6, sd: 0.64 }, 
  { month: 4, weight: 7.0, sd: 0.78 }, { month: 6, weight: 7.9, sd: 0.87 }, 
  { month: 9, weight: 8.9, sd: 0.98 }, { month: 12, weight: 9.6, sd: 1.08 },
  { month: 15, weight: 10.3, sd: 1.16 }, { month: 18, weight: 10.9, sd: 1.24 }, 
  { month: 24, weight: 12.2, sd: 1.46 }
];

export const WHO_GROWTH_REFERENCE_HEIGHT = [
  { month: 0, height: 49.9, sd: 1.89 }, { month: 2, height: 58.4, sd: 2.18 }, 
  { month: 4, height: 63.9, sd: 2.34 }, { month: 6, height: 67.6, sd: 2.44 }, 
  { month: 9, height: 72.0, sd: 2.59 }, { month: 12, height: 75.7, sd: 2.73 },
  { month: 15, height: 79.1, sd: 2.86 }, { month: 18, height: 82.3, sd: 2.99 }, 
  { month: 24, height: 87.8, sd: 3.25 }
];
