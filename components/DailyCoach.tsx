import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { DailyLog, UserGoal } from '../types';
import { generateDailySummary } from '../services/geminiService';
import { Card } from './ui/Card';

interface DailyCoachProps {
  logs: DailyLog[];
  goal: UserGoal;
}

export const DailyCoach: React.FC<DailyCoachProps> = ({ logs, goal }) => {
  const [summary, setSummary] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Only generate if there are logs and no summary yet (or logs changed significantly - simple version here)
    if (logs.length > 0 && !summary) {
      handleGenerate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logs.length]);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const result = await generateDailySummary(logs, goal);
      setSummary(result);
    } catch (e) {
      // Fail silently
    } finally {
      setIsLoading(false);
    }
  };

  if (logs.length === 0) return null;

  return (
    <Card className="bg-gradient-to-br from-emerald-50 to-lime-50 border-emerald-100">
      <div className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-emerald-600" />
          <h3 className="font-bold text-emerald-900">Daily Coach</h3>
        </div>
        
        {isLoading ? (
          <div className="animate-pulse space-y-2">
            <div className="h-4 bg-emerald-100/50 rounded w-3/4"></div>
            <div className="h-4 bg-emerald-100/50 rounded w-full"></div>
            <div className="h-4 bg-emerald-100/50 rounded w-5/6"></div>
          </div>
        ) : (
          <p className="text-emerald-800 leading-relaxed text-sm">
            {summary}
          </p>
        )}
      </div>
    </Card>
  );
};