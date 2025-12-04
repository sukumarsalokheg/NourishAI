export interface FoodItem {
  item: string;
  description: string;
  estimated_calories: number;
  estimated_protein_g: number;
  estimated_carbs_g: number;
  estimated_fat_g: number;
  confidence?: number; // Only for image analysis
}

export interface DailyLog {
  id: string;
  timestamp: number;
  items: FoodItem[];
  type: 'text' | 'image';
}

export enum UserGoal {
  MAINTAIN = "Maintain current weight and energy",
  LOSE_WEIGHT = "Sustainable weight loss",
  GAIN_MUSCLE = "Build muscle and increase strength",
  EAT_HEALTHIER = "Eat more whole foods and vegetables",
  MORE_PROTEIN = "Increase protein intake",
}

export interface DailySummary {
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}
