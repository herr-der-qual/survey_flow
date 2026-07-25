import {type Request, type Response} from 'express'
import { HealthModel } from './health-model.js'

export class HealthController {
    constructor(private healthModel: HealthModel) {}

    check = async (_: Request, res: Response) => {
        const status = await this.healthModel.getStatus()
        res.json(status)
    }
}
