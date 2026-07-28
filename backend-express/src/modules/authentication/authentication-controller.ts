import type {Request, Response} from 'express';
import {z} from 'zod';

import {validateBody} from "@/middleware/validate.js";
import {userFacade} from "@/modules/user/user-facade.js";
import {
    clearJwtCookie,
    generateJwtToken,
    getIsPasswordValid, hashPassword,
    setJwtCookie,
} from './authentication-utils.js'

export async function login(request: Request, response: Response) {
    const body = await validateBody(
        z.object({
            email: z.email(),
            password: z.string().min(8),
        }),
        request,
        response,
    )

    const user = await userFacade.retrieveByEmail(body.email)
    if (!user) {
        response.status(401).json({message: 'Invalid credentials'});
        return
    }

    const isPasswordValid = await getIsPasswordValid(body.password, user.password)
    if (!isPasswordValid) {
        response.status(401).json({message: 'Invalid credentials'});
        return
    }

    const token = generateJwtToken(user);
    setJwtCookie(response, token);
    response.status(200).json({message: 'Logged in successfully'})
}

export async function register(request: Request, response: Response) {
    const body = await validateBody(
        z.object({
            email: z.email(),
            password: z.string().min(8)
        }),
        request,
        response,
    )

    const existingUser = await userFacade.retrieveByEmail(body.email)
    if (existingUser) {
        response.status(409).json({message: 'User already exists'})
        return
    }

    const password = await hashPassword(body.password)
    const user = await userFacade.save({
        email: body.email,
        password: password,
    })

    const token = generateJwtToken(user)
    setJwtCookie(response, token)

    response.status(201).json({message: 'User registered successfully'})
}

export async function logout(request: Request, response: Response) {
    clearJwtCookie(response)

    response.status(200).json({message: 'Logged out successfully'})
}