import 'dotenv/config'
import {JWT_ACCESS_TOKEN, JWT_REFRESH_TOKEN} from "@/modules/authentication/authentication-const.js";
import {createId} from "@paralleldrive/cuid2";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import type { Request, Response } from 'express';
import { createHash } from 'crypto';

import type {RefreshToken, User} from "@prisma/client";
import {token} from "morgan";

export async function hashPassword(password: string) {
    return await bcrypt.hash(password, 10)
}

export function hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
}

export async function getIsPasswordValid(
    password: string,
    hashedPassword: string,
) {
    return await bcrypt.compare(password, hashedPassword);
}

export function generateAccessToken(user: User) {
    const tokenPayload = {
        id: user.id,
        email: user.email,
    }

    return jwt.sign(tokenPayload, process.env.JWT_SECRET_ACCESS as string, {
        expiresIn: 60 * 60 * 24 * 365,
    });
}

export function generateRefreshToken() {
    return createId()
}

export function setAccessTokenCookie(response: Response, token: string) {
    response.cookie(JWT_ACCESS_TOKEN, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000
    })
}

export function setRefreshTokenCookie(response: Response, token: string) {
    response.cookie(JWT_REFRESH_TOKEN, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000
    })
}

export function clearAccessTokenCookie(response: Response) {
    response.clearCookie(JWT_ACCESS_TOKEN, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
    })
}

export function clearRefreshTokenCookie(response: Response) {
    response.clearCookie(JWT_REFRESH_TOKEN, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
    })
}

const isTokenValid = (token: jwt.JwtPayload | string) => {
    return typeof token === 'object'
        && token !== null
        && 'id' in token
        && 'email' in token;
}

export function getAccessTokenFromCookie(request: Request) {
    const token = request.cookies[JWT_ACCESS_TOKEN]
    if (!token) {
        throw new Error('No token found.');
    }

    const decodedToken = jwt.verify(token, process.env.JWT_SECRET_ACCESS as string)
    if (isTokenValid(decodedToken)) {
        return decodedToken;
    }

    throw new Error('Invalid token payload.');
}

export function getRefreshTokenFromCookie(request: Request): string | null {
    const token = request.cookies[JWT_REFRESH_TOKEN];
    return token || null;
}

export function getIsRefreshTokenValid(refreshTokenInstance: RefreshToken) {
    const isFresh = refreshTokenInstance.expiresAt.getTime() > Date.now()
    const isNotRevoked = refreshTokenInstance.revokedAt === null

    return isFresh && isNotRevoked
}
