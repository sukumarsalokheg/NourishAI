import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { DailySummary } from '../types';

interface NutritionChartsProps {
  summary: DailySummary;
}

// Vegetable Garden Palette
// Protein: Kale/Spinach (Deep Green)
// Carbs: Peas/Lettuce (Fresh Lime Green)
// Fat: Corn/Squash (Golden Yellow)
const COLORS = ['#15803d', '#84cc16', '#eab308']; 

export const NutritionCharts: React.FC<NutritionChartsProps> = ({ summary }) => {
  const data = [
    { name: 'Protein', value: summary.totalProtein, unit: 'g' },
    { name: 'Carbs', value: summary.totalCarbs, unit: 'g' },
    { name: 'Fat', value: summary.totalFat, unit: 'g' },
  ];

  // If no data, show a placeholder
  if (summary.totalCalories === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-stone-400 text-sm">
        Log your first meal to see breakdown
      </div>
    );
  }

  return (
    <div className="flex flex-row items-center justify-between h-48 w-full">
      <div className="flex-1 h-full relative">
         <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={60}
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value: number, name: string) => [`${value}g`, name]}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
          </PieChart>
        </ResponsiveContainer>
        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xl font-bold text-stone-800">{summary.totalCalories}</span>
          <span className="text-xs text-stone-500">kcal</span>
        </div>
      </div>

      <div className="flex flex-col gap-3 pr-4">
        {data.map((item, index) => (
          <div key={item.name} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
            <div className="flex flex-col">
              <span className="text-xs text-stone-500 font-medium uppercase">{item.name}</span>
              <span className="text-sm font-semibold text-stone-800">{item.value}{item.unit}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};