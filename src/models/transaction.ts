import { Sequelize, DataTypes, Model, Optional } from 'sequelize';

interface TransactionAttributes {
  id: number;
  addys: string;
  value: number;
  hash: string;
  hex: string;
  status: string;
}

interface TransactionCreationAttributes extends Optional<TransactionAttributes, 'id'> {}

export class Transaction extends Model<TransactionAttributes, TransactionCreationAttributes> implements TransactionAttributes {
  public id!: number;
  public addys!: string;
  public value!: number;
  public hash!: string;
  public hex!: string;
  public status!: string;
}

export const initTransaction = (sequelize: Sequelize): typeof Transaction => {
  Transaction.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    addys: { type: DataTypes.TEXT, allowNull: false },
    value: { type: DataTypes.DOUBLE, allowNull: false },
    hash: { type: DataTypes.TEXT, allowNull: false },
    hex: { type: DataTypes.TEXT, allowNull: false },
    status: { type: DataTypes.STRING, allowNull: false }
  }, {
    sequelize,
    tableName: 'transactions',
    paranoid: true
  });

  return Transaction;
};