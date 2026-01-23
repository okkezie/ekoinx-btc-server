import { Sequelize, DataTypes, Model, Optional } from 'sequelize';

interface AddressAttributes {
  id: number;
  walletId: number;
  indx: number;
  path: string;
  addy: string;
  hardened: boolean;
  spent: boolean;
  active: boolean;
  balance: number | null;
  prevAddy: string | null;
  nextAddy: string | null;
  spentOn: Date | null;
  purpose: string | null;
  remarks: string | null;
}

interface AddressCreationAttributes extends Optional<AddressAttributes, 'id' | 'hardened' | 'spent' | 'active' | 'balance' | 'prevAddy' | 'nextAddy' | 'spentOn' | 'purpose' | 'remarks'> {}

export class Address extends Model<AddressAttributes, AddressCreationAttributes> implements AddressAttributes {
  public id!: number;
  public walletId!: number;
  public indx!: number;
  public path!: string;
  public addy!: string;
  public hardened!: boolean;
  public spent!: boolean;
  public active!: boolean;
  public balance!: number | null;
  public prevAddy!: string | null;
  public nextAddy!: string | null;
  public spentOn!: Date | null;
  public purpose!: string | null;
  public remarks!: string | null;
}

export const initAddress = (sequelize: Sequelize): typeof Address => {
  Address.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    walletId: { type: DataTypes.INTEGER, allowNull: false, field: 'wallet_id' },
    indx: { type: DataTypes.INTEGER, allowNull: false },
    path: { type: DataTypes.STRING, allowNull: false },
    addy: { type: DataTypes.STRING, allowNull: false },
    hardened: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    spent: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    balance: { type: DataTypes.DOUBLE, allowNull: true },
    prevAddy: { type: DataTypes.STRING, allowNull: true, field: 'prev_addy' },
    nextAddy: { type: DataTypes.STRING, allowNull: true, field: 'next_addy' },
    spentOn: { type: DataTypes.DATE, allowNull: true, field: 'spent_on' },
    purpose: { type: DataTypes.STRING, allowNull: true, defaultValue: 'OUT' },
    remarks: { type: DataTypes.TEXT, allowNull: true }
  }, {
    sequelize,
    tableName: 'addresses',
    paranoid: true
  });

  return Address;
};