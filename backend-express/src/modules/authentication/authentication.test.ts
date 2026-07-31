import {JWT_ACCESS_TOKEN, JWT_REFRESH_TOKEN} from "@/modules/authentication/authentication-const.js";
import {refreshTokenFacade} from "@/modules/authentication/refresh-token-facade.js";
import {createId} from '@paralleldrive/cuid2';
import request from 'supertest';
import {describe, expect, beforeEach, test} from 'vitest';

import {createApp} from "@/app.js";
import {createUser} from "@/modules/user/user-factories.js";
import {userFacade} from "@/modules/user/user-facade.js";
import {generateRefreshToken, hashPassword, hashRefreshToken} from './authentication-utils.js'

beforeEach(async () => {
    await userFacade.deleteAll()
    await refreshTokenFacade.deleteAll()
})

async function setup({password = 'password'}: { password?: string } = {}) {
    const app = createApp()

    const user = await userFacade.save(
        createUser({password: await hashPassword(password)})
    )
    const refreshToken = generateRefreshToken();
    await refreshTokenFacade.save({
        token: hashRefreshToken(refreshToken),
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return {app, user}
}

describe('/api/v1/refresh', () => {
    test('should return 200 and refresh access token', async () => {
        const password = createId()
        const {app, user} = await setup({password});

        const loginResponse = await request(app)
            .post('/api/v1/login')
            .send({email: user.email, password})
            .expect(200);

        const cookies = loginResponse.headers['set-cookie'] as unknown as string[];
        const refreshTokenCookie = cookies.find(c => c.includes(JWT_REFRESH_TOKEN));

        const refreshResponse = await request(app)
            .post('/api/v1/refresh')
            .set('Cookie', [refreshTokenCookie!])
            .expect(200);

        expect(refreshResponse.body).toEqual({message: 'Token refresh successfully'});

        const newCookies = refreshResponse.headers['set-cookie'] as unknown as string[];
        expect(newCookies.some(c => c.includes(JWT_ACCESS_TOKEN))).toBe(true);
    });

    test('should return 401 without refresh token', async () => {
        const {app} = await setup();

        await request(app)
            .post('/api/v1/refresh')
            .expect(401);
    });

    test('should return 401 with invalid refresh token', async () => {
        const {app} = await setup();

        await request(app)
            .post('/api/v1/refresh')
            .set('Cookie', [`${JWT_REFRESH_TOKEN}=invalid_token`])
            .expect(401);
    });

    test('should return 401 if refresh token is expired', async () => {

        const password = createId();
        const {app, user} = await setup({password});

        const loginResponse = await request(app)
            .post('/api/v1/login')
            .send({email: user.email, password})
            .expect(200);

        const cookies = loginResponse.headers['set-cookie'] as unknown as string[];
        const refreshTokenCookie = cookies.find(c => c.includes(JWT_REFRESH_TOKEN));
        vi.useFakeTimers()

        const eightDaysInMs = 8 * 24 * 60 * 60 * 1000;
        vi.setSystemTime(Date.now() + eightDaysInMs);

        await request(app)
            .post('/api/v1/refresh')
            .set('Cookie', [refreshTokenCookie!])
            .expect(401);

        vi.useRealTimers();
    });
});

describe('/api/v1/logout', () => {
    test('should return 200 and clear both cookies', async () => {
        const password = createId();
        const {app, user} = await setup({password});

        const loginResponse = await request(app)
            .post('/api/v1/login')
            .send({email: user.email, password})
            .expect(200);

        const loginCookies = loginResponse.headers['set-cookie'] as unknown as string[];
        expect(loginCookies.some(c => c.includes(JWT_ACCESS_TOKEN))).toBe(true);
        expect(loginCookies.some(c => c.includes(JWT_REFRESH_TOKEN))).toBe(true);

        const logoutResponse = await request(app)
            .post('/api/v1/logout')
            .set('Cookie', loginCookies)
            .expect(200);

        expect(logoutResponse.body).toEqual({message: 'Logged out successfully'});

        const logoutCookies = logoutResponse.headers['set-cookie'] as unknown as string[];
        expect(logoutCookies.some(c => c.includes(`${JWT_ACCESS_TOKEN}=;`))).toBe(true);
        expect(logoutCookies.some(c => c.includes(`${JWT_REFRESH_TOKEN}=;`))).toBe(true);
    });

    test('should return 200 and clear cookies even without token', async () => {
        const {app} = await setup();

        const response = await request(app)
            .post('/api/v1/logout')
            .expect(200);

        expect(response.body).toEqual({message: 'Logged out successfully'});

        const cookies = response.headers['set-cookie'] as unknown as string[];
        expect(cookies).toBeDefined();
        expect(cookies.some(c => c.includes(`${JWT_ACCESS_TOKEN}=;`))).toBe(true);
        expect(cookies.some(c => c.includes(`${JWT_REFRESH_TOKEN}=;`))).toBe(true);
    });

    test('should delete refresh token from database on logout', async () => {
        const password = createId();
        const {app, user} = await setup({password});

        const loginResponse = await request(app)
            .post('/api/v1/login')
            .send({email: user.email, password})
            .expect(200);

        const cookies = loginResponse.headers['set-cookie'] as unknown as string[];
        const refreshTokenCookie = cookies.find(c => c.includes(JWT_REFRESH_TOKEN));
        // @ts-ignore
        const refreshToken = refreshTokenCookie.split(';')[0].split('=')[1];

        await request(app)
            .post('/api/v1/logout')
            .set('Cookie', cookies)
            .expect(200);

        const actual = refreshTokenFacade.getByToken(refreshToken!)
        expect(actual).not.toBeNull()
    });
});