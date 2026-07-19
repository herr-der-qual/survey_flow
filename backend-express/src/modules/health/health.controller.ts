import {type Request, type Response} from 'express'
import { HealthService } from './health.service.js'

export class HealthController {
    constructor(private healthService: HealthService) {}

    check = async (_: Request, res: Response) => {
        const status = await this.healthService.getStatus()
        res.json(status)
    }
}
