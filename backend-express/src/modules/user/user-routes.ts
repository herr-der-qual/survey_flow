import {deleteUser, getAllUsers, getUser, updateUser} from "@/modules/user/user-controller.js";
import {Router} from 'express'

import {asyncHandler} from "@/utils/async-handler.js";

const router = Router()

router.get('/', asyncHandler(getAllUsers))
router.get('/:id', asyncHandler(getUser))
router.patch('/:id', asyncHandler(updateUser))
router.delete('/:id', asyncHandler(deleteUser))

export {router as userRoutes}
