import { Sequelize, DataTypes, Model, Optional } from 'sequelize';

interface WalletAttributes {
  id: number;
  name: string;
  hd: boolean;
  xpub: string;
  xpriv: string | null;
  wif: string | null;
  addresses: number;
  remarks: string | null;
}

interface WalletCreationAttributes extends Optional<WalletAttributes, 'id' | 'hd' | 'xpriv' | 'wif' | 'remarks'> {}

export class Wallet extends Model<WalletAttributes, WalletCreationAttributes> implements WalletAttributes {
  public id!: number;
  public name!: string;
  public hd!: boolean;
  public xpub!: string;
  public xpriv!: string | null;
  public wif!: string | null;
  public addresses!: number;
  public remarks!: string | null;
}

export const initWallet = (sequelize: Sequelize): typeof Wallet => {
  Wallet.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    hd: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    xpub: { type: DataTypes.TEXT, allowNull: false },
    xpriv: { type: DataTypes.TEXT, allowNull: true },
    wif: { type: DataTypes.TEXT, allowNull: true },
    addresses: { type: DataTypes.INTEGER, allowNull: false },
    remarks: { type: DataTypes.TEXT, allowNull: true }
  }, {
    sequelize,
    tableName: 'wallets',
    paranoid: true
  });

  return Wallet;
};