import {Router} from 'express'
import { HealthModel } from './health.model.js'
import { HealthController } from './health.controller.js'
import { asyncHandler} from "@/utils/async-handler.js";

const healthService = new HealthModel()
const healthController = new HealthController(healthService)
const router = Router()

router.get('/', asyncHandler(healthController.check))

export default router