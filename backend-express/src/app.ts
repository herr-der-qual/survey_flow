import express, { type Application } from 'express'
import cors from 'cors'
import helmet from 'helmet'

import healthRouter from '@/modules/health/health.routes.js'


export function createApp() : Application {
    const app = express()

    app.use(helmet())
    app.use(cors())
    app.use(express.json())
    app.use(express.urlencoded({extended: true}))

    app.use('/health', healthRouter)

    return app
}