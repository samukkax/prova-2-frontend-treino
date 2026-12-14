import { Router } from 'express'
import AuthMiddleware from '../app/Http/Middlewares/AuthMiddleware.js'
import MetricsController from '../app/Http/Controllers/MetricsController.js'
import AuthController from '../app/Http/Controllers/AuthController.js'
import UserController from '../app/Http/Controllers/UserController.js'
import ProfileController from '../app/Http/Controllers/ProfileController.js'
import PictureController from '../app/Http/Controllers/PictureController.js'
import WorkoutController from '../app/Http/Controllers/WorkoutController.js'
import GroupController from '../app/Http/Controllers/GroupController.js'
import MyGroupController from '../app/Http/Controllers/MyGroupController.js'
import SearchController from '../app/Http/Controllers/SearchController.js'

const router = Router()

router.get('/health', (_req, res) => res.json({ ok: true, service: 'nodeweb' }))
router.get('/metrics', MetricsController)
router.post('/login', AuthController.login)
router.post('/logout', AuthController.logout)
router.post('/users', AuthController.register)

router.use(AuthMiddleware)

router.get('/users', UserController.list)
router.get('/me', ProfileController.show)
router.put('/me', ProfileController.update)
router.post('/me/picture', PictureController.upload)
router.get('/me/picture', PictureController.show)
router.get('/me/workouts', WorkoutController.list)
router.post('/me/workouts', WorkoutController.create)
router.put('/me/workouts/:id', WorkoutController.update)
router.delete('/me/workouts/:id', WorkoutController.remove)
router.get('/me/groups', MyGroupController.list)
router.post('/me/groups', MyGroupController.sync)
router.delete('/me/groups/:id', MyGroupController.remove)
router.get('/groups', GroupController.list)
router.post('/groups', GroupController.create)
router.put('/groups/:id', GroupController.update)
router.delete('/groups/:id', GroupController.remove)
router.get('/groups/:id/messages', GroupController.messages)
router.get('/search/groups', SearchController.searchGroups)

export default router
