import { Router } from 'express';
import multer from 'multer';
import { CSVService } from '../services/csv.service';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });
const csvService = new CSVService();

router.post('/upload', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    if (req.file.mimetype !== 'text/csv' && !req.file.originalname.endsWith('.csv')) {
      return res.status(400).json({ error: 'File must be a CSV' });
    }

    const result = await csvService.processCSV(req.file.buffer);

    res.json({
      message: 'CSV processed successfully',
      successfulRows: result.success,
      errors: result.errors,
    });
  } catch (error) {
    next(error);
  }
});

export default router;

