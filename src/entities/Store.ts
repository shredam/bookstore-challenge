import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface StoreAttributes {
  id: number;
  name: string;
  address: string;
  logo: string | null;
}

interface StoreCreationAttributes extends Optional<StoreAttributes, 'id' | 'logo'> {}

export class Store extends Model<StoreAttributes, StoreCreationAttributes> implements StoreAttributes {
  public id!: number;
  public name!: string;
  public address!: string;
  public logo!: string | null;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Store.init(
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
    address: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    logo: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'stores',
    timestamps: true,
  }
);