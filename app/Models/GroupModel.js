import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

const GroupModel = sequelize.define('GroupModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    modality: { type: DataTypes.STRING(80), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { tableName: 'groups', timestamps: false })

export default GroupModel
