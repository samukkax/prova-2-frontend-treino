import UserModel from './UserModel.js'
import WorkoutModel from './WorkoutModel.js'
import GroupModel from './GroupModel.js'
import UserGroupModel from './UserGroupModel.js'
import MessageModel from './MessageModel.js'

UserModel.hasMany(WorkoutModel, { foreignKey: 'user_id', as: 'workouts', onDelete: 'CASCADE' })
WorkoutModel.belongsTo(UserModel, { foreignKey: 'user_id', as: 'user' })

UserModel.belongsToMany(GroupModel, { through: UserGroupModel, foreignKey: 'user_id', otherKey: 'group_id', as: 'groups' })
GroupModel.belongsToMany(UserModel, { through: UserGroupModel, foreignKey: 'group_id', otherKey: 'user_id', as: 'members' })

GroupModel.hasMany(MessageModel, { foreignKey: 'group_id', as: 'messages', onDelete: 'CASCADE' })
MessageModel.belongsTo(GroupModel, { foreignKey: 'group_id', as: 'group' })
UserModel.hasMany(MessageModel, { foreignKey: 'user_id', as: 'messages', onDelete: 'CASCADE' })
MessageModel.belongsTo(UserModel, { foreignKey: 'user_id', as: 'user' })

export { UserModel, WorkoutModel, GroupModel, UserGroupModel, MessageModel }
