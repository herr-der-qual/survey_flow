import {ConflictError, NotFoundError} from "@/utils/prisma-errors.js";
import type {User} from "@prisma/client";
import type {Request, Response} from 'express';
import {z} from 'zod';

import {requireAuthentication} from "@/middleware/require-authentication.js";
import {validateBody, validateParams, validateQuery} from "@/middleware/validate.js";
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

export async function getUser(request: Request, response: Response) {
    requireAuthentication(request, response)
    const {id} = await validateParams(
        z.object({id: z.cuid2()}),
        request,
        response,
    ) as { id: string }
    const user = await userFacade.retrieveById(id)
    if (!user) {
        response.status(404).json({message: 'Not Found'})
        return
    }

    response.status(200).json(user)
}

export async function updateUser(request: Request, response: Response) {
    requireAuthentication(request, response)
    const {id} = await validateParams(
        z.object({id: z.cuid2()}),
        request,
        response,
    ) as { id: string }
    const body = await validateBody(
        z.object({
            email: z.email().optional(),
            name: z.string().optional(),
            id: z.never().optional(),
        }),
        request,
        response,
    )

    if (Object.keys(body).length === 0) {
        response.status(400).json({message: 'No valid fields to update'});
        return;
    }

    if ('id' in body) {
        response.status(400).json({message: 'ID cannot be updated'});
        return;
    }

    try {
        const user = await userFacade.update({id, data: body});
        response.status(200).json(user);
    } catch (error) {
        if (error instanceof NotFoundError) {
            response.status(404).json({message: 'Not Found'});
            return;
        } else if (error instanceof ConflictError) {
            response.status(409).json({message: 'Email already exists'});
            return;
        }

        throw error;
    }
}

export async function deleteUser(request: Request, response: Response) {
    requireAuthentication(request, response)

    const {id} = await validateParams(
        z.object({id: z.cuid2()}),
        request,
        response,
    ) as { id: string }

    try {
        const user: User | null = await userFacade.retrieveById(id)
        if (!user) {
            response.status(404).json({message: 'Not Found'})
            return
        }

        await userFacade.delete({id})
        response.status(204).send()
    } catch (error) {
        if (error instanceof NotFoundError) {
            response.status(404).json({message: 'Not Found'});
            return;
        }

        throw error;
    }
}
