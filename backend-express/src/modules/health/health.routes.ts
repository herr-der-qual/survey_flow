import {Router} from 'express'
import { HealthModel } from './health.model.js'
import { HealthController } from './health.controller.js'

const healthService = new HealthModel()
const healthController = new HealthController(healthService)
const router = Router()

router.get('/', healthController.check)

export default router