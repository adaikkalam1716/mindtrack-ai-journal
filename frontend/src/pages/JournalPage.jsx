import { format } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';

const emptyForm = {
  title: '',
  content: '',
  date: format(new Date(), 'yyyy-MM-dd'),
  tags: ''
};

const moodBadgeClass = {
  very_negative: 'bg-red-100 text-red-700',
  negative: 'bg-orange-100 text-orange-700',
  neutral: 'bg-slate-200 text-slate-700',
  positive: 'bg-green-100 text-green-700',
  very_positive: 'bg-emerald-100 text-emerald-700'
};

const JournalPage = () => {
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [filters, setFilters] = useState({ q: '', mood: '', tag: '' });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchEntries = async () => {
    const params = {};
    if (filters.q) params.q = filters.q;
    if (filters.mood) params.mood = filters.mood;
    if (filters.tag) params.tag = filters.tag;

    const { data } = await api.get('/journal', { params });
    setEntries(data);
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const allTags = useMemo(() => {
    const set = new Set();
    entries.forEach((e) => e.tags?.forEach((t) => set.add(t)));
    return [...set];
  }, [entries]);

  const handleFilter = async (e) => {
    e.preventDefault();
    await fetchEntries();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      title: form.title,
      content: form.content,
      date: form.date,
      tags: form.tags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
    };

    try {
      if (editingId) {
        await api.put(`/journal/${editingId}`, payload);
      } else {
        await api.post('/journal', payload);
      }

      setForm(emptyForm);
      setEditingId(null);
      await fetchEntries();
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (entry) => {
    setEditingId(entry._id);
    setForm({
      title: entry.title || '',
      content: entry.content,
      date: format(new Date(entry.date), 'yyyy-MM-dd'),
      tags: entry.tags?.join(', ') || ''
    });
  };

  const deleteEntry = async (id) => {
    await api.delete(`/journal/${id}`);
    await fetchEntries();
  };

  const exportPDF = async () => {
    const response = await api.get('/journal/export/pdf', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'journal-export.pdf');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="card">
        <h2 className="mb-3 text-xl font-semibold">{editingId ? 'Edit Journal Entry' : 'New Journal Entry'}</h2>
        <form className="grid gap-3" onSubmit={handleSubmit}>
          <input className="input" placeholder="Title" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
          <textarea className="input min-h-[140px]" placeholder="Write your day..." value={form.content} onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))} required />
          <div className="grid gap-3 md:grid-cols-2">
            <input className="input" type="date" value={form.date} onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))} />
            <input className="input" placeholder="Tags (comma-separated)" value={form.tags} onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))} />
          </div>
          <div className="flex gap-2">
            <button className="btn-primary" disabled={loading} type="submit">{loading ? 'Saving...' : editingId ? 'Update' : 'Save Entry'}</button>
            {editingId && (
              <button className="btn-secondary" type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
                Cancel Edit
              </button>
            )}
            <button className="btn-secondary" type="button" onClick={exportPDF}>Export PDF</button>
          </div>
        </form>
      </div>

      <div className="card">
        <form className="grid gap-3 md:grid-cols-4" onSubmit={handleFilter}>
          <input className="input" placeholder="Search text" value={filters.q} onChange={(e) => setFilters((p) => ({ ...p, q: e.target.value }))} />
          <select className="input" value={filters.mood} onChange={(e) => setFilters((p) => ({ ...p, mood: e.target.value }))}>
            <option value="">All moods</option>
            <option value="very_negative">Very negative</option>
            <option value="negative">Negative</option>
            <option value="neutral">Neutral</option>
            <option value="positive">Positive</option>
            <option value="very_positive">Very positive</option>
          </select>
          <select className="input" value={filters.tag} onChange={(e) => setFilters((p) => ({ ...p, tag: e.target.value }))}>
            <option value="">All tags</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>
          <button className="btn-secondary" type="submit">Apply filters</button>
        </form>
      </div>

      <div className="space-y-3">
        {entries.map((entry) => (
          <article key={entry._id} className="card">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-semibold">{entry.title || 'Untitled Entry'}</h3>
                <p className="text-xs text-slate-500">{format(new Date(entry.date), 'PPP')}</p>
              </div>
              <span className={`rounded-full px-2 py-1 text-xs ${moodBadgeClass[entry.moodLabel] || 'bg-slate-100'}`}>
                {entry.moodLabel} ({entry.sentimentScore})
              </span>
            </div>
            <p className="mb-2 whitespace-pre-wrap text-sm leading-6">{entry.content}</p>
            <p className="mb-2 text-xs text-slate-600 dark:text-slate-300"><strong>AI insights:</strong> {entry.aiInsights}</p>
            {entry.reflectionSuggestions?.length > 0 && (
              <ul className="mb-2 list-disc space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-300">
                {entry.reflectionSuggestions.map((s, idx) => <li key={idx}>{s}</li>)}
              </ul>
            )}
            <div className="mb-3 flex flex-wrap gap-2">
              {entry.tags?.map((tag) => (
                <span key={tag} className="rounded-full bg-slate-100 px-2 py-1 text-xs dark:bg-slate-800">#{tag}</span>
              ))}
              {entry.emotions?.map((emotion) => (
                <span key={emotion} className="rounded-full bg-emerald-100 px-2 py-1 text-xs text-emerald-700">{emotion}</span>
              ))}
              {entry.topics?.map((topic) => (
                <span key={topic} className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700">{topic}</span>
              ))}
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary" onClick={() => startEdit(entry)}>Edit</button>
              <button className="btn-secondary" onClick={() => deleteEntry(entry._id)}>Delete</button>
            </div>
          </article>
        ))}
        {entries.length === 0 && <div className="card text-sm text-slate-500">No entries found.</div>}
      </div>
    </div>
  );
};

export default JournalPage;
