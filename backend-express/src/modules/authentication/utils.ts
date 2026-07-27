import 'dotenv/config'
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import type { Response } from 'express';


import type {User} from "@prisma/client";

export async function hashPassword(password: string) {
    return await bcrypt.hash(password, 10)
}

export async function getIsPasswordValid(
    password: string,
    hashedPassword: string,
) {
    return await bcrypt.compare(password, hashedPassword);
}

export function generateJwtToken(user: User) {
    const tokenPayload = {
        id: user.id,
        email: user.email,
    }

    return jwt.sign(tokenPayload, process.env.JWT_SECRET_ACCESS as string, {
        expiresIn: 60 * 60 * 24 * 365,
    });
}

export function setJwtCookie(response: Response, token: string) {
    response.cookie('jwt', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
    });
}

export function clearJwtCookie(response: Response) {
    response.clearCookie('jwt', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
    });
}