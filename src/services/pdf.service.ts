import PDFDocument from 'pdfkit';
import { Store } from '../entities';
import { sequelize } from '../config/database';
import { QueryTypes } from 'sequelize';
import * as fs from 'fs';

interface TopBook {
  name: string;
  author: string;
  price: number;
}

interface TopAuthor {
  name: string;
  bookCount: number;
}

export class PDFService {
  async generateStoreReport(storeId: number): Promise<{ buffer: Buffer; filename: string }> {
    // Get store details
    const store = await Store.findByPk(storeId);
    if (!store) {
      throw new Error('Store not found');
    }

    // Get top 5 priciest books
    const topBooks: TopBook[] = await sequelize.query(
      `
      SELECT b.name, a.name as author, sb.price
      FROM store_books sb
      INNER JOIN books b ON sb.book_id = b.id
      INNER JOIN authors a ON b.author_id = a.id
      WHERE sb.store_id = :storeId
      ORDER BY sb.price DESC
      LIMIT 5
      `,
      {
        replacements: { storeId },
        type: QueryTypes.SELECT,
      }
    );

    // Get top 5 prolific authors
    const topAuthors: TopAuthor[] = await sequelize.query(
      `
      SELECT a.name, COUNT(DISTINCT b.id) as "bookCount"
      FROM store_books sb
      INNER JOIN books b ON sb.book_id = b.id
      INNER JOIN authors a ON b.author_id = a.id
      WHERE sb.store_id = :storeId
      GROUP BY a.id, a.name
      ORDER BY "bookCount" DESC
      LIMIT 5
      `,
      {
        replacements: { storeId },
        type: QueryTypes.SELECT,
      }
    );

    // Generate PDF
    const doc = new PDFDocument();
    const chunks: Buffer[] = [];

    doc.on('data', (chunk) => chunks.push(chunk));

    return new Promise((resolve, reject) => {
      doc.on('end', () => {
        const buffer = Buffer.concat(chunks);
        const date = new Date().toISOString().split('T')[0];
        const filename = `${store.name.replace(/[^a-z0-9]/gi, '_')}-Report-${date}.pdf`;
        resolve({ buffer, filename });
      });

      doc.on('error', reject);

      // Add logo if exists
      if (store.logo) {
        console.log('Logo path from database:', store.logo);
        console.log('File exists?', fs.existsSync(store.logo));
        
        if (fs.existsSync(store.logo)) {
          try {
            console.log('Adding logo to PDF:', store.logo);
            doc.image(store.logo, 50, 45, { width: 100 });
            doc.moveDown(4);
          } catch (error) {
            console.error('Error loading logo:', error);
          }
        } else {
          console.log('Logo file not found:', store.logo);
        }
      } else {
        console.log('No logo specified for this store');
      }

      // Title
      doc.fontSize(24).font('Helvetica-Bold').text(store.name, { align: 'center' });
      doc.fontSize(12).font('Helvetica').text(store.address, { align: 'center' });
      doc.moveDown(2);

      // Top 5 Priciest Books
      doc.fontSize(16).font('Helvetica-Bold').text('Top 5 Priciest Books', { underline: true });
      doc.moveDown(0.5);

      if (topBooks.length === 0) {
        doc.fontSize(12).font('Helvetica').text('No books available');
      } else {
        topBooks.forEach((book, index) => {
          doc.fontSize(12).font('Helvetica')
            .text(`${index + 1}. ${book.name} by ${book.author} - $${parseFloat(book.price.toString()).toFixed(2)}`);
        });
      }

      doc.moveDown(2);

      // Top 5 Prolific Authors
      doc.fontSize(16).font('Helvetica-Bold').text('Top 5 Prolific Authors', { underline: true });
      doc.moveDown(0.5);

      if (topAuthors.length === 0) {
        doc.fontSize(12).font('Helvetica').text('No authors available');
      } else {
        topAuthors.forEach((author, index) => {
          doc.fontSize(12).font('Helvetica')
            .text(`${index + 1}. ${author.name} - ${author.bookCount} book(s)`);
        });
      }

      doc.end();
    });
  }
}

