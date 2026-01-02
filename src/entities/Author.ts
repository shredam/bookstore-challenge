import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface AuthorAttributes {
  id: number;
  name: string;
}

interface AuthorCreationAttributes extends Optional<AuthorAttributes, 'id'> {}

export class Author extends Model<AuthorAttributes, AuthorCreationAttributes> implements AuthorAttributes {
  public id!: number;
  public name!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Author.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
  },
  {
    sequelize,
    tableName: 'authors',
    timestamps: true,
  }
);