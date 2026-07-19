import {Router} from 'express'
import { HealthService } from './health.service.js'
import { HealthController } from './health.controller.js'

const healthService = new HealthService()
const healthController = new HealthController(healthService)
const router = Router()

router.get('/', healthController.check)

export default router