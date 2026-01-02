import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';

interface StoreBookAttributes {
  storeId: number;
  bookId: number;
  price: number;
  copies: number;
  soldOut: boolean;
}

export class StoreBook extends Model<StoreBookAttributes> implements StoreBookAttributes {
  public storeId!: number;
  public bookId!: number;
  public price!: number;
  public copies!: number;
  public soldOut!: boolean;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

StoreBook.init(
  {
    storeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      field: 'store_id',
    },
    bookId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      field: 'book_id',
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    copies: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    soldOut: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'sold_out',
    },
  },
  {
    sequelize,
    tableName: 'store_books',
    timestamps: true,
  }
);