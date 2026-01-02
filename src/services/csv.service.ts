import { parse } from 'csv-parse';
import { Readable } from 'stream';
import { Store, Author, Book, StoreBook } from '../entities';

interface CSVRow {
  store_name: string;
  store_address: string;
  book_name: string;
  pages: string;
  author_name: string;
  price: string;
  logo: string;
}

export class CSVService {
  async processCSV(fileBuffer: Buffer): Promise<{ success: number; errors: string[] }> {
    const records: CSVRow[] = [];
    const errors: string[] = [];

    return new Promise((resolve, reject) => {
      const stream = Readable.from(fileBuffer);
      const parser = parse({
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });

      stream.pipe(parser)
        .on('data', (record: CSVRow) => {
          records.push(record);
        })
        .on('error', (error) => {
          reject(error);
        })
        .on('end', async () => {
          let successCount = 0;

          for (const record of records) {
            try {
              await this.processRow(record);
              successCount++;
            } catch (error: any) {
              errors.push(`Error processing row: ${JSON.stringify(record)} - ${error.message}`);
            }
          }

          resolve({ success: successCount, errors });
        });
    });
  }

  private async processRow(row: CSVRow): Promise<void> {
    // Validate data
    if (!row.store_name || !row.book_name || !row.author_name) {
      throw new Error('Missing required fields');
    }

    const pages = parseInt(row.pages);
    const price = parseFloat(row.price);

    if (isNaN(pages) || isNaN(price)) {
      throw new Error('Invalid pages or price value');
    }

    // Find or create store
    const [store] = await Store.findOrCreate({
      where: { name: row.store_name },
      defaults: {
        name: row.store_name,
        address: row.store_address,
        logo: row.logo || null,
      },
    });

    // Find or create author
    const [author] = await Author.findOrCreate({
      where: { name: row.author_name },
      defaults: { name: row.author_name },
    });

    // Find or create book
    const [book] = await Book.findOrCreate({
      where: { name: row.book_name, authorId: author.id },
      defaults: {
        name: row.book_name,
        pages: pages,
        authorId: author.id,
      },
    });

    // Find or create/update store_book
    const [storeBook, created] = await StoreBook.findOrCreate({
      where: { storeId: store.id, bookId: book.id },
      defaults: {
        storeId: store.id,
        bookId: book.id,
        price: price,
        copies: 1,
        soldOut: false,
      },
    });

    if (!created) {
      // Update existing record - increment copies
      storeBook.copies += 1;
      storeBook.price = price; // Update price
      await storeBook.save();
    }
  }
}

