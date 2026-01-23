import { Sequelize, DataTypes, Model, Optional } from 'sequelize';

interface RequestAttributes {
  id: number;
  addy: string;
  value: number;
  userId: string;
  email: string;
  status: string;
  ip: string;
  ref: string;
  hash: string | null;
  remarks: string | null;
}

interface RequestCreationAttributes extends Optional<RequestAttributes, 'id' | 'hash' | 'remarks'> {}

export class Request extends Model<RequestAttributes, RequestCreationAttributes> implements RequestAttributes {
  public id!: number;
  public addy!: string;
  public value!: number;
  public userId!: string;
  public email!: string;
  public status!: string;
  public ip!: string;
  public ref!: string;
  public hash!: string | null;
  public remarks!: string | null;
}

export const initRequest = (sequelize: Sequelize): typeof Request => {
  Request.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    addy: { type: DataTypes.STRING, allowNull: false },
    value: { type: DataTypes.DOUBLE, allowNull: false },
    userId: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    status: { type: DataTypes.STRING, allowNull: false },
    ip: { type: DataTypes.STRING, allowNull: false },
    ref: { type: DataTypes.STRING, allowNull: false },
    hash: { type: DataTypes.TEXT, allowNull: true },
    remarks: { type: DataTypes.TEXT, allowNull: true }
  }, {
    sequelize,
    tableName: 'requests',
    paranoid: true
  });

  return Request;
};