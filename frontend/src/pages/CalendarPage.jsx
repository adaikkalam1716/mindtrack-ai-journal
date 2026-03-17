import { eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, startOfMonth, startOfWeek } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';

const moodEmoji = {
  very_negative: '😞',
  negative: '🙁',
  neutral: '😐',
  positive: '🙂',
  very_positive: '😄'
};

const CalendarPage = () => {
  const [month, setMonth] = useState(new Date());
  const [entriesByDate, setEntriesByDate] = useState({});

  useEffect(() => {
    api.get('/journal/calendar').then((res) => setEntriesByDate(res.data));
  }, []);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [month]);

  const shiftMonth = (delta) => {
    const next = new Date(month);
    next.setMonth(next.getMonth() + delta);
    setMonth(next);
  };

  return (
    <div className="space-y-4">
      <div className="card flex items-center justify-between">
        <h2 className="text-xl font-semibold">Calendar View</h2>
        <div className="flex items-center gap-2">
          <button className="btn-secondary" onClick={() => shiftMonth(-1)}>Prev</button>
          <p className="min-w-32 text-center text-sm">{format(month, 'MMMM yyyy')}</p>
          <button className="btn-secondary" onClick={() => shiftMonth(1)}>Next</button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-500">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((day) => {
          const key = format(day, 'yyyy-MM-dd');
          const entries = entriesByDate[key] || [];
          const mood = entries[0]?.moodLabel;

          return (
            <div
              key={key}
              className={`min-h-24 rounded-xl border p-2 text-xs ${
                isSameMonth(day, month)
                  ? 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                  : 'border-slate-100 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-950'
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <span>{format(day, 'd')}</span>
                {mood && <span>{moodEmoji[mood] || '📝'}</span>}
              </div>
              <div className="space-y-1">
                {entries.slice(0, 2).map((entry) => (
                  <div key={entry._id} className="truncate rounded bg-slate-100 px-1 py-0.5 dark:bg-slate-800">
                    {entry.title || 'Untitled'}
                  </div>
                ))}
                {entries.length > 2 && <div className="text-[10px] text-slate-500">+{entries.length - 2} more</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarPage;
