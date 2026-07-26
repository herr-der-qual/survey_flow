import {Router} from 'express';

import {asyncHandler} from '@/utils/async-handler.js';
import {login, register} from './authentication-controller.js';

const router = Router();

router.post('/login', asyncHandler(login));
router.post('/register', asyncHandler(register))

export {router as authenticationRoutes}
