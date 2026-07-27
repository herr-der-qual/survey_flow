import {getAllUsers} from "@/modules/user/user-controller.js";
import {Router} from 'express'

import {asyncHandler} from "@/utils/async-handler.js";

const router = Router()

router.get('/', asyncHandler(getAllUsers))

export {router as userRoutes}
