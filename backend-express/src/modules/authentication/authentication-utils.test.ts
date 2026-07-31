import {refreshTokenFacade} from "@/modules/authentication/refresh-token-facade.js";
import {userFacade} from "@/modules/user/user-facade.js";
import {createId} from '@paralleldrive/cuid2';
import type {RefreshToken} from "@prisma/client";
import {beforeEach, describe, expect, test} from 'vitest';

import {
    getIsPasswordValid,
    hashPassword,
    generateAccessToken, getIsRefreshTokenValid
} from './authentication-utils.js'

beforeEach(async () => {
    await refreshTokenFacade.deleteAll()
})

describe('getIsPasswordValid() & hashPassword()', () => {
    test('should return hashed password', async () => {
        const password = createId();
        const hashedPassword = await hashPassword(password);

        const actual = await getIsPasswordValid(password, hashedPassword);
        const expected = true;

        expect(actual).toEqual(expected);
    });
});

describe('generateJwtToken()', () => {
    test('should generate jwt token', () => {
        const user = {
            id: 'ozlnvq593weqj51j5p69adul',
            email: 'Jamarcus.Haag44@hotmail.com',
            name: 'Dr. Philip Lindgren',
            createdAt: new Date('2022-09-25T20:03:54.119Z'),
            updatedAt: new Date('2025-01-29T11:25:38.342Z'),
            password: 'b6d93ffb-8093-4940-bd1f-c9e8020851e4',
        };
        const jwtToken = generateAccessToken(user);

        const actual = jwtToken.startsWith('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9');
        const expected = true;

        expect(actual).toEqual(expected);
    });
});

describe('getIsRefreshTokenValid()', () => {
    test('should be valid', async () => {
        const refreshTokenInstance = {
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            revokedAt: null,
        } as RefreshToken;

        const result = getIsRefreshTokenValid(refreshTokenInstance);

        expect(result).toBe(true);
    })

    test('should be invalid by expired reason', async () => {
        const refreshTokenInstance = {
            expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
            revokedAt: null,
        } as RefreshToken;

        const result = getIsRefreshTokenValid(refreshTokenInstance);

        expect(result).toBe(false);
    })

    test('should be invalid by revoke reason', async () => {
        const refreshTokenInstance = {
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            revokedAt: new Date(),
        } as RefreshToken;

        const result = getIsRefreshTokenValid(refreshTokenInstance);

        expect(result).toBe(false);
    })
})
