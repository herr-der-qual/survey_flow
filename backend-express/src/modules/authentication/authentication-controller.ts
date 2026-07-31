import {RefreshTokenFacade, refreshTokenFacade} from "@/modules/authentication/refresh-token-facade.js";
import type {RefreshToken, User} from "@prisma/client";
import type {Request, Response} from 'express';
import {z} from 'zod';

import {validateBody} from "@/middleware/validate.js";
import {userFacade} from "@/modules/user/user-facade.js";
import {
    clearAccessTokenCookie, clearRefreshTokenCookie,
    generateAccessToken, generateRefreshToken,
    getIsPasswordValid, getIsRefreshTokenValid, getRefreshTokenFromCookie, hashPassword, hashRefreshToken,
    setAccessTokenCookie, setRefreshTokenCookie,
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

    const accessToken = generateAccessToken(user)
    const refreshToken = generateRefreshToken()

    await refreshTokenFacade.save({
        token: hashRefreshToken(refreshToken),
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    })

    setAccessTokenCookie(response, accessToken)
    setRefreshTokenCookie(response, refreshToken)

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

    const accessToken = generateAccessToken(user)
    const refreshToken = generateRefreshToken()

    await refreshTokenFacade.save({
        token: hashRefreshToken(refreshToken),
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    })

    setAccessTokenCookie(response, accessToken)
    setRefreshTokenCookie(response, refreshToken)

    response.status(201).json({message: 'User registered successfully'})
}

export async function logout(request: Request, response: Response) {
    const refreshToken = getRefreshTokenFromCookie(request)
    if (refreshToken) {
        await refreshTokenFacade.deleteByToken(refreshToken)
    }

    clearAccessTokenCookie(response)
    clearRefreshTokenCookie(response)

    response.status(200).json({message: 'Logged out successfully'})
}

export async function refresh(request: Request, response: Response) {
    const refreshToken = getRefreshTokenFromCookie(request)
    if (!refreshToken) {
        response.status(401).json({message: 'Invalid refresh token'})
        return
    }

    const refreshTokenInstance: RefreshToken | null = await refreshTokenFacade.getByToken(refreshToken)
    if (!refreshTokenInstance) {
        response.status(401).json({message: 'Invalid refresh token'})
        return
    }

    const isTokenValid = getIsRefreshTokenValid(refreshTokenInstance)
    if (!isTokenValid) {
        response.status(401).json({message: 'Invalid refresh token'})
        return
    }

    const user: User | null = await userFacade.retrieveById(refreshTokenInstance.userId)
    if (!user) {
        response.status(401).json({message: 'Invalid refresh token'})
        return
    }

    const token = generateAccessToken(user)
    setAccessTokenCookie(response, token)

    response.status(200).json({message: 'Token refresh successfully'})
}
