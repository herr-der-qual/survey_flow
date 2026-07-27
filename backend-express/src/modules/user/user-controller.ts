import type {Request, Response} from 'express';
import {z} from 'zod';

import {requireAuthentication} from "@/middleware/require-authentication.js";
import {validateQuery} from "@/middleware/validate.js";
import {userFacade} from "@/modules/user/user-facade.js";

export async function getAllUsers(request: Request, response: Response) {
    requireAuthentication(request, response)
    const query = await validateQuery(
        z.object({
            page: z.coerce.number().positive().default(1),
            pageSize: z.coerce.number().positive().default(10),
        }),
        request,
        response,
    )

    const users = await userFacade.retrieveMany({
        page: query.page,
        pageSize: query.pageSize,
    })

    response.status(200).json(users)
}
