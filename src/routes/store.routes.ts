import { Router } from 'express';
import { PDFService } from '../services/pdf.service';

const router = Router();
const pdfService = new PDFService();

router.get('/:id/download-report', async (req, res, next) => {
  try {
    const storeId = parseInt(req.params.id);

    if (isNaN(storeId)) {
      return res.status(400).json({ error: 'Invalid store ID' });
    }

    const { buffer, filename } = await pdfService.generateStoreReport(storeId);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (error: any) {
    if (error.message === 'Store not found') {
      return res.status(404).json({ error: 'Store not found' });
    }
    next(error);
  }
});

export default router;

