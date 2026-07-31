import {Router} from 'express';

import {asyncHandler} from '@/utils/async-handler.js';
import {login, logout, register, refresh} from './authentication-controller.js';

const router = Router();

router.post('/login', asyncHandler(login));
router.post('/register', asyncHandler(register))
router.post('/logout', asyncHandler(logout))
router.post('/refresh', asyncHandler(refresh))

export {router as authenticationRoutes}
