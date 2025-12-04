import React, { useState, useEffect } from 'react';
import { Plus, Target, Utensils, History } from 'lucide-react';
import { Card } from './components/ui/Card';
import { Button } from './components/ui/Button';
import { NutritionCharts } from './components/NutritionCharts';
import { LogEntryModal } from './components/LogEntryModal';
import { DailyCoach } from './components/DailyCoach';
import { DailyLog, FoodItem, UserGoal } from './types';

// Helper to calculate totals
const calculateTotals = (logs: DailyLog[]) => {
  return logs.reduce(
    (acc, log) => {
      log.items.forEach((item) => {
        acc.totalCalories += item.estimated_calories;
        acc.totalProtein += item.estimated_protein_g;
        acc.totalCarbs += item.estimated_carbs_g;
        acc.totalFat += item.estimated_fat_g;
      });
      return acc;
    },
    { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 }
  );
};

const App: React.FC = () => {
  // State
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [userGoal, setUserGoal] = useState<UserGoal>(UserGoal.MAINTAIN);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [view, setView] = useState<'today' | 'settings'>('today');

  // Load from local storage on mount
  useEffect(() => {
    const savedLogs = localStorage.getItem('nourish_logs');
    const savedGoal = localStorage.getItem('nourish_goal');
    if (savedLogs) setLogs(JSON.parse(savedLogs));
    if (savedGoal) setUserGoal(savedGoal as UserGoal);
  }, []);

  // Save logs to local storage
  useEffect(() => {
    localStorage.setItem('nourish_logs', JSON.stringify(logs));
  }, [logs]);
  
  // Save goal to local storage
  useEffect(() => {
    localStorage.setItem('nourish_goal', userGoal);
  }, [userGoal]);

  const handleAddLog = (items: FoodItem[], type: 'text' | 'image') => {
    const newLog: DailyLog = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      items,
      type
    };
    setLogs((prev) => [newLog, ...prev]);
    setIsLogModalOpen(false);
  };

  const handleRemoveLog = (id: string) => {
    setLogs((prev) => prev.filter(l => l.id !== id));
  };

  const dailySummary = calculateTotals(logs);

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-900 pb-24">
      
      {/* Header */}
      <header className="bg-white sticky top-0 z-10 border-b border-stone-100 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold">N</div>
          <h1 className="text-xl font-bold tracking-tight text-stone-800">NourishAI</h1>
        </div>
        <button 
          onClick={() => setView(view === 'today' ? 'settings' : 'today')}
          className="p-2 text-stone-400 hover:bg-stone-100 rounded-full transition-colors"
        >
          {view === 'today' ? <Target className="w-5 h-5" /> : <History className="w-5 h-5" />}
        </button>
      </header>

      <main className="max-w-xl mx-auto p-4 space-y-6">
        
        {view === 'settings' ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <h2 className="text-2xl font-bold text-stone-800">Your Goal</h2>
            <Card className="p-4 space-y-2">
              {(Object.values(UserGoal) as UserGoal[]).map((goal) => (
                <label key={goal} className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${userGoal === goal ? 'border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500' : 'border-stone-200 hover:border-emerald-200'}`}>
                  <input 
                    type="radio" 
                    name="goal" 
                    value={goal}
                    checked={userGoal === goal}
                    onChange={(e) => setUserGoal(e.target.value as UserGoal)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 border-gray-300"
                  />
                  <span className="font-medium text-stone-700">{goal}</span>
                </label>
              ))}
            </Card>
            <div className="pt-4">
                <Button variant="secondary" onClick={() => setView('today')} className="w-full">
                    Back to Today
                </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Daily Overview */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-stone-800 flex items-center gap-2">
                Today's Overview
              </h2>
              <Card className="p-4">
                <NutritionCharts summary={dailySummary} />
              </Card>
            </section>

             {/* AI Coach */}
             <section>
                <DailyCoach logs={logs} goal={userGoal} />
             </section>

            {/* Recent Logs */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-stone-800">Recent Meals</h2>
              {logs.length === 0 ? (
                <div className="text-center py-12 text-stone-400 bg-white rounded-2xl border border-dashed border-stone-200">
                  <Utensils className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No meals logged today yet.</p>
                  <p className="text-sm">Tap the + button to start.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {logs.map((log) => (
                    <Card key={log.id} className="p-0">
                      <div className="p-4 flex flex-col gap-3">
                        <div className="flex items-start justify-between">
                          <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                           <button onClick={() => handleRemoveLog(log.id)} className="text-xs text-red-400 hover:text-red-600">Delete</button>
                        </div>
                        
                        <div className="space-y-3">
                          {log.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-start border-b border-stone-50 last:border-0 pb-2 last:pb-0">
                              <div>
                                <p className="font-medium text-stone-800">{item.item}</p>
                                <p className="text-sm text-stone-500">{item.description}</p>
                                {item.confidence && (
                                  <span className="inline-block mt-1 text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">
                                    {(item.confidence * 100).toFixed(0)}% Match
                                  </span>
                                )}
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-stone-700">{item.estimated_calories} <span className="text-xs font-normal text-stone-500">kcal</span></p>
                                <p className="text-xs text-stone-400">
                                  P:{item.estimated_protein_g} C:{item.estimated_carbs_g} F:{item.estimated_fat_g}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* Sticky Action Button */}
      <div className="fixed bottom-6 left-0 right-0 p-4 flex justify-center z-20 pointer-events-none">
        <button
          onClick={() => setIsLogModalOpen(true)}
          className="pointer-events-auto bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-600/30 rounded-full px-6 py-4 flex items-center gap-2 font-bold transition-transform active:scale-95"
        >
          <Plus className="w-6 h-6" />
          <span>Log Meal</span>
        </button>
      </div>

      {/* Modal */}
      {isLogModalOpen && (
        <LogEntryModal 
          onClose={() => setIsLogModalOpen(false)} 
          onSuccess={handleAddLog} 
        />
      )}
    </div>
  );
};

export default App;