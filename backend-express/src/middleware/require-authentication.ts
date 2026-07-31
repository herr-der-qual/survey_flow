import type {Request, Response} from 'express'

import {getAccessTokenFromCookie} from "@/modules/authentication/authentication-utils.js";

export function requireAuthentication(request: Request, response: Response) {
    try {
        return getAccessTokenFromCookie(request)
    } catch {
        throw response.status(401).json({message: 'Unauthorized'})
    }
}