import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

const UserGroupModel = sequelize.define('UserGroupModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    group_id: { type: DataTypes.INTEGER, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, {
    tableName: 'user_groups',
    timestamps: false,
    indexes: [{ unique: true, fields: ['user_id', 'group_id'] }]
})

export default UserGroupModel
