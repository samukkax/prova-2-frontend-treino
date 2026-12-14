import { createCrudApi } from './createCrudApi'
import type { Workout, WorkoutCreate, WorkoutUpdate } from '../types/models'

export const workoutApi = createCrudApi<Workout, WorkoutCreate, WorkoutUpdate>('me/workouts')
