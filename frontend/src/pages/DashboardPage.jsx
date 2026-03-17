import { useEffect, useMemo, useState } from 'react';
import { Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../api/client';

const moodColors = {
  very_negative: '#ef4444',
  negative: '#f97316',
  neutral: '#a3a3a3',
  positive: '#22c55e',
  very_positive: '#16a34a'
};

const DashboardPage = () => {
  const [analytics, setAnalytics] = useState({ trend: [], moodDistribution: [] });
  const [weekly, setWeekly] = useState(null);

  useEffect(() => {
    Promise.all([api.get('/journal/analytics'), api.get('/journal/weekly-summary')]).then(([a, w]) => {
      setAnalytics(a.data);
      setWeekly(w.data);
    });
  }, []);

  const moodData = useMemo(
    () =>
      analytics.moodDistribution.map((m) => ({
        name: m._id,
        value: m.count
      })),
    [analytics.moodDistribution]
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card">
          <p className="text-sm text-slate-500">Entries this week</p>
          <h2 className="text-2xl font-semibold">{weekly?.totalEntries ?? '-'}</h2>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Avg sentiment (7d)</p>
          <h2 className="text-2xl font-semibold">{weekly?.avgSentiment ?? '-'}</h2>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Most frequent mood</p>
          <h2 className="text-2xl font-semibold">{moodData[0]?.name || '-'}</h2>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card h-[320px]">
          <h3 className="mb-3 font-semibold">Mood trend (30 days)</h3>
          <ResponsiveContainer width="100%" height="88%">
            <LineChart data={analytics.trend}>
              <XAxis dataKey="date" hide />
              <YAxis domain={[-1, 1]} />
              <Tooltip />
              <Line type="monotone" dataKey="avgSentiment" stroke="#10b981" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card h-[320px]">
          <h3 className="mb-3 font-semibold">Mood distribution</h3>
          <ResponsiveContainer width="100%" height="88%">
            <PieChart>
              <Pie data={moodData} dataKey="value" nameKey="name" outerRadius={100} label>
                {moodData.map((entry) => (
                  <Cell key={entry.name} fill={moodColors[entry.name] || '#94a3b8'} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 className="mb-2 font-semibold">Weekly AI Summary</h3>
        <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">{weekly?.aiSummary || 'Loading summary...'}</p>
      </div>
    </div>
  );
};

export default DashboardPage;
