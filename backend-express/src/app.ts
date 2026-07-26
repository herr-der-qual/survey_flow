import express, {type Application} from 'express'
import cookieParser from 'cookie-parser';
import cors from 'cors'
import helmet from 'helmet'
import morgan from "morgan"

import {apiV1Router} from "@/routes.js"

export function createApp(): Application {
    const app = express()
    const environment = process.env.NODE_ENV

    app.use(helmet())
    app.use(cors())
    app.use(express.json())
    app.use(express.urlencoded({extended: true}))
    app.use(cookieParser());
    app.use(environment === 'development' ? morgan('dev') : morgan('tiny'))
    app.use('/api/v1', apiV1Router)

    return app
}