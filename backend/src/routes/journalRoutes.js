import { Router } from 'express';
import {
  analytics,
  calendarEntries,
  createEntry,
  createEntryValidation,
  deleteEntry,
  exportPDF,
  getEntry,
  listEntries,
  listEntriesValidation,
  updateEntry,
  weeklySummary
} from '../controllers/journalController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', listEntriesValidation, listEntries);
router.post('/', createEntryValidation, createEntry);
router.get('/analytics', analytics);
router.get('/calendar', calendarEntries);
router.get('/weekly-summary', weeklySummary);
router.get('/export/pdf', exportPDF);
router.get('/:id', getEntry);
router.put('/:id', updateEntry);
router.delete('/:id', deleteEntry);

export default router;
