import mongoose from 'mongoose';

const journalEntrySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, required: true, index: true },
    title: { type: String, default: '', trim: true },
    content: { type: String, required: true, trim: true },
    sentimentScore: { type: Number, min: -1, max: 1, default: 0 },
    moodLabel: {
      type: String,
      enum: ['very_negative', 'negative', 'neutral', 'positive', 'very_positive'],
      default: 'neutral'
    },
    emotions: [{ type: String, trim: true }],
    topics: [{ type: String, trim: true }],
    tags: [{ type: String, trim: true }],
    aiInsights: { type: String, default: '' },
    reflectionSuggestions: [{ type: String }]
  },
  { timestamps: true }
);

journalEntrySchema.index({ title: 'text', content: 'text', topics: 'text', tags: 'text' });

export default mongoose.model('JournalEntry', journalEntrySchema);
