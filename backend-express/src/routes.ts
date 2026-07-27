import {Router} from 'express';

import {userRoutes} from "@/modules/user/user-routes.js";
import healthRouter from '@/modules/health/health-routes.js'
import {authenticationRoutes} from "@/modules/authentication/authentication-routes.js";

export const apiV1Router = Router()

apiV1Router.use('/health', healthRouter)
apiV1Router.use(authenticationRoutes)
apiV1Router.use('/users', userRoutes)
