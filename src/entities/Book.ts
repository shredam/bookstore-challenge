import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface BookAttributes {
  id: number;
  name: string;
  pages: number;
  authorId: number;
}

interface BookCreationAttributes extends Optional<BookAttributes, 'id'> {}

export class Book extends Model<BookAttributes, BookCreationAttributes> implements BookAttributes {
  public id!: number;
  public name!: string;
  public pages!: number;
  public authorId!: number;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Book.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    pages: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    authorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'author_id',
    },
  },
  {
    sequelize,
    tableName: 'books',
    timestamps: true,
  }
);