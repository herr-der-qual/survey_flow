import {createId} from '@paralleldrive/cuid2';
import request from 'supertest';
import {describe, expect, onTestFinished, test} from 'vitest';

import {createApp} from "@/app.js";
import {createUser} from "@/modules/user/user-factories.js";
import {userFacade} from "@/modules/user/user-facade.js";
import {hashPassword} from './authentication-utils.js'

async function setup({password = 'password'}: { password?: string } = {}) {
    const app = createApp()

    const user = await userFacade.save(
        createUser({password: await hashPassword(password)})
    )

    onTestFinished(async () => {
        await userFacade.delete({id: user.id})
    })

    return {app, user}
}

describe('/api/v1/login', () => {
    test('should login with valid data', async () => {
        const password = createId()
        const {app, user} = await setup({password});

        const actual = await request(app)
            .post('/api/v1/login')
            .send({email: user.email, password})
            .expect(200)

        expect(actual.body).toEqual({message: 'Logged in successfully'});
        const cookies = actual.headers['set-cookie'] as unknown as string[];
        expect(cookies).toBeDefined();
        expect(cookies.some(cookie => cookie.includes('jwt='))).toEqual(true)
    })

    test('should return 401 for non existing user', async () => {
        const {app} = await setup();

        const {body: actual} = await request(app)
            .post('/api/v1/login')
            .send({email: 'non-existing@test.com', password: 'password'})
            .expect(401);
        const expected = {message: 'Invalid credentials'};

        expect(actual).toEqual(expected);
    })

    test('should return 401 for invalid credentials', async () => {
        const {app, user} = await setup();

        const actual = await request(app)
            .post('/api/v1/login')
            .send({email: user.email, password: 'invalid password'})
            .expect(401);

        expect(actual.body).toEqual({message: 'Invalid credentials'});
    })

    test('should return 400 for invalid data', async () => {
        const {app} = await setup();

        const {body: actual} = await request(app)
            .post('/api/v1/login')
            .send({})
            .expect(400);
        const expected = {
            message: 'Bad Request',
            errors: [
                {
                    code: 'invalid_type',
                    expected: 'string',
                    message: 'Invalid input: expected string, received undefined',
                    path: ['email'],
                },
                {
                    code: 'invalid_type',
                    expected: 'string',
                    message: 'Invalid input: expected string, received undefined',
                    path: ['password'],
                },
            ],
        };

        expect(actual).toEqual(expected);
    });
})

describe('/api/v1/register', () => {
    test('should return 201 for valid data', async () => {
        const app = createApp()

        const {body: actual} = await request(app)
            .post('/api/v1/register')
            .send({email: 'test@example.com', password: 'password123'})
            .expect(201)

        expect(actual).toEqual({message: 'User registered successfully'})

        const createdUser = await userFacade.retrieveByEmail('test@example.com')
        expect(createdUser).toBeDefined()
        expect(createdUser?.email).toEqual('test@example.com')

        if (createdUser) {
            await userFacade.delete({id: createdUser.id})
        }
    })

    test('should return 409 for already existing user', async () => {
        const password = createId()
        const {app, user} = await setup({password})
        const {body: actual} = await request(app)
            .post('/api/v1/register')
            .send({email: user.email, password: 'newpassword123'})
            .expect(409)

        expect(actual).toEqual({message: 'User already exists'})
    })

    test('should return 400 for invalid data', async () => {
        const app = createApp()
        const {body: actual} = await request(app)
            .post('/api/v1/register')
            .send({})
            .expect(400)

        expect(actual).toEqual({
            message: 'Bad Request',
            errors: [
                {
                    code: 'invalid_type',
                    expected: 'string',
                    message: 'Invalid input: expected string, received undefined',
                    path: ['email'],
                },
                {
                    code: 'invalid_type',
                    expected: 'string',
                    message: 'Invalid input: expected string, received undefined',
                    path: ['password'],
                },
            ],
        });
    })
})

describe('/api/v1/logout', () => {
    test('should return 200 and clear jwt cookie', async () => {
        const {app} = await setup();

        const response = await request(app).post('/api/v1/logout').expect(200)

        expect(response.body).toEqual({message: 'Logged out successfully'})

        const cookies = response.headers['set-cookie'] as unknown as string[];
        expect(cookies).toBeDefined()
        expect(cookies).toEqual([
            'jwt=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Strict',
        ]);
    })
});