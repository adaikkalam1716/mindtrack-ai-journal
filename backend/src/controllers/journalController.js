import { body, query, validationResult } from 'express-validator';
import PDFDocument from 'pdfkit';
import JournalEntry from '../models/JournalEntry.js';
import { analyzeEntryWithAI, generateWeeklySummary } from '../services/aiService.js';

export const createEntryValidation = [
  body('content').trim().isLength({ min: 1 }).withMessage('Content is required'),
  body('title').optional().trim(),
  body('date').optional().isISO8601().withMessage('Invalid date'),
  body('tags').optional().isArray().withMessage('Tags must be an array')
];

export const listEntriesValidation = [
  query('from').optional().isISO8601().withMessage('from must be date'),
  query('to').optional().isISO8601().withMessage('to must be date'),
  query('mood').optional().isString(),
  query('tag').optional().isString(),
  query('q').optional().isString()
];

const getErrors = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return true;
  }
  return false;
};

export const createEntry = async (req, res) => {
  if (getErrors(req, res)) return;

  const { title = '', content, date, tags = [] } = req.body;
  const ai = await analyzeEntryWithAI(content);

  const entry = await JournalEntry.create({
    user: req.user.id,
    title,
    content,
    date: date ? new Date(date) : new Date(),
    tags: [...new Set(tags.map((t) => String(t).toLowerCase()))],
    ...ai
  });

  return res.status(201).json(entry);
};

export const listEntries = async (req, res) => {
  if (getErrors(req, res)) return;

  const { from, to, mood, tag, q } = req.query;
  const filter = { user: req.user.id };

  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
  }

  if (mood) filter.moodLabel = mood;
  if (tag) filter.tags = { $in: [tag.toLowerCase()] };

  if (q) {
    filter.$text = { $search: q };
  }

  const entries = await JournalEntry.find(filter).sort({ date: -1, createdAt: -1 });
  return res.json(entries);
};

export const getEntry = async (req, res) => {
  const entry = await JournalEntry.findOne({ _id: req.params.id, user: req.user.id });
  if (!entry) return res.status(404).json({ message: 'Entry not found' });
  return res.json(entry);
};

export const updateEntry = async (req, res) => {
  const { title, content, date, tags } = req.body;

  const entry = await JournalEntry.findOne({ _id: req.params.id, user: req.user.id });
  if (!entry) return res.status(404).json({ message: 'Entry not found' });

  entry.title = title ?? entry.title;
  entry.date = date ? new Date(date) : entry.date;

  if (Array.isArray(tags)) {
    entry.tags = [...new Set(tags.map((t) => String(t).toLowerCase()))];
  }

  if (typeof content === 'string' && content.trim() !== entry.content) {
    entry.content = content;
    const ai = await analyzeEntryWithAI(content);
    entry.sentimentScore = ai.sentimentScore;
    entry.moodLabel = ai.moodLabel;
    entry.emotions = ai.emotions;
    entry.topics = ai.topics;
    entry.aiInsights = ai.aiInsights;
    entry.reflectionSuggestions = ai.reflectionSuggestions;
  }

  await entry.save();
  return res.json(entry);
};

export const deleteEntry = async (req, res) => {
  const entry = await JournalEntry.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!entry) return res.status(404).json({ message: 'Entry not found' });
  return res.json({ message: 'Entry deleted' });
};

export const weeklySummary = async (req, res) => {
  const start = new Date();
  start.setDate(start.getDate() - 7);

  const entries = await JournalEntry.find({ user: req.user.id, date: { $gte: start } }).sort({ date: 1 });

  const avgSentiment = entries.length
    ? entries.reduce((acc, e) => acc + e.sentimentScore, 0) / entries.length
    : 0;

  const moodCounts = entries.reduce((acc, entry) => {
    acc[entry.moodLabel] = (acc[entry.moodLabel] || 0) + 1;
    return acc;
  }, {});

  const aiSummary = entries.length ? await generateWeeklySummary(entries) : 'No entries this week.';

  return res.json({
    totalEntries: entries.length,
    avgSentiment: Number(avgSentiment.toFixed(2)),
    moodCounts,
    aiSummary
  });
};

export const analytics = async (req, res) => {
  const start = new Date();
  start.setDate(start.getDate() - 30);

  const trend = await JournalEntry.aggregate([
    { $match: { user: req.user.id, date: { $gte: start } } },
    {
      $group: {
        _id: {
          y: { $year: '$date' },
          m: { $month: '$date' },
          d: { $dayOfMonth: '$date' }
        },
        avgSentiment: { $avg: '$sentimentScore' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.y': 1, '_id.m': 1, '_id.d': 1 } }
  ]);

  const formattedTrend = trend.map((item) => {
    const { y, m, d } = item._id;
    const date = new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
    return {
      date,
      avgSentiment: Number(item.avgSentiment.toFixed(2)),
      entries: item.count
    };
  });

  const moodDistribution = await JournalEntry.aggregate([
    { $match: { user: req.user.id } },
    { $group: { _id: '$moodLabel', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);

  return res.json({ trend: formattedTrend, moodDistribution });
};

export const calendarEntries = async (req, res) => {
  const entries = await JournalEntry.find({ user: req.user.id })
    .select('date title moodLabel sentimentScore')
    .sort({ date: 1 });

  const grouped = entries.reduce((acc, entry) => {
    const key = new Date(entry.date).toISOString().slice(0, 10);
    if (!acc[key]) acc[key] = [];
    acc[key].push(entry);
    return acc;
  }, {});

  return res.json(grouped);
};

export const exportPDF = async (req, res) => {
  const entries = await JournalEntry.find({ user: req.user.id }).sort({ date: 1 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="journal-export.pdf"');

  const doc = new PDFDocument({ margin: 40 });
  doc.pipe(res);

  doc.fontSize(20).text('AI Journal Export', { underline: true });
  doc.moveDown();

  entries.forEach((entry, index) => {
    doc.fontSize(12).text(`${index + 1}. ${new Date(entry.date).toDateString()} - ${entry.title || 'Untitled'}`);
    doc.fontSize(10).fillColor('#444').text(`Mood: ${entry.moodLabel} | Sentiment: ${entry.sentimentScore}`);
    doc.fillColor('black').text(entry.content);

    if (entry.tags?.length) {
      doc.fillColor('#333').text(`Tags: ${entry.tags.join(', ')}`);
    }

    doc.moveDown();
    if (doc.y > 700) doc.addPage();
  });

  doc.end();
};
