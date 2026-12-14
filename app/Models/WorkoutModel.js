import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

const WorkoutModel = sequelize.define('WorkoutModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    title: { type: DataTypes.STRING(140), allowNull: false },
    category: { type: DataTypes.STRING(80), allowNull: false },
    duration_minutes: { type: DataTypes.INTEGER, allowNull: false },
    notes: { type: DataTypes.TEXT, allowNull: true, defaultValue: null },
    workout_date: { type: DataTypes.DATEONLY, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { tableName: 'workouts', timestamps: false })

export default WorkoutModel
