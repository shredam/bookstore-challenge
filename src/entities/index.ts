import { Store } from './Store';
import { Author } from './Author';
import { Book } from './Book';
import { StoreBook } from './StoreBook';

// Define associations
Author.hasMany(Book, { foreignKey: 'authorId', as: 'books' });
Book.belongsTo(Author, { foreignKey: 'authorId', as: 'author' });

Store.belongsToMany(Book, { through: StoreBook, foreignKey: 'storeId', otherKey: 'bookId', as: 'books' });
Book.belongsToMany(Store, { through: StoreBook, foreignKey: 'bookId', otherKey: 'storeId', as: 'stores' });

Store.hasMany(StoreBook, { foreignKey: 'storeId', as: 'storeBooks' });
StoreBook.belongsTo(Store, { foreignKey: 'storeId', as: 'store' });

Book.hasMany(StoreBook, { foreignKey: 'bookId', as: 'storeBooks' });
StoreBook.belongsTo(Book, { foreignKey: 'bookId', as: 'book' });

export { Store, Author, Book, StoreBook };