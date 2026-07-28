import type {User} from '@prisma/client';
import request from 'supertest';
import {describe, expect, onTestFinished, test} from 'vitest';

import {createApp} from '@/app.js';

import {
    generateJwtToken,
} from '@/modules/authentication/authentication-utils.js';
import {createUser} from './user-factories.js';
import {userFacade} from './user-facade.js';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function setup(numberOfProfiles = 1) {
    const app = createApp();

    const users: User[] = [];
    for (let i = 0; i < numberOfProfiles; i += 1) {
        const user = await userFacade.save(
            createUser(),
        );
        users.push(user);
        await sleep(100);
    }

    const token = generateJwtToken(users[0]!);

    onTestFinished(async () => {
        try {
            await Promise.all(
                users.map(user => userFacade.delete({id: user.id})),
            );
        } catch {
        }
    });

    return {
        app,
        token,
        users: users.toSorted(
            (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
        ),
    };
}

describe('/api/v1/users', () => {
    describe('/', () => {
        describe('GET', () => {
            test('should return 401 for unauthenticated request', async () => {
                const {app} = await setup();

                const {status: actual} = await request(app).get(
                    '/api/v1/users',
                );
                const expected = 401;

                expect(actual).toEqual(expected);
            });

            test('should return 200 and paginated users', async () => {
                const {app, users, token} = await setup(3);
                const [first, second] = users as [User, User];

                const actual = await request(app)
                    .get('/api/v1/users')
                    .set('Cookie', [`jwt=${token}`])
                    .query({page: 1, pageSize: 2})
                    .expect(200);
                const expected = [
                    {
                        id: first.id,
                        email: first.email,
                        name: first.name,
                        password: first.password,
                        createdAt: first.createdAt.toISOString(),
                        updatedAt: first.updatedAt.toISOString(),
                    },
                    {
                        id: second.id,
                        email: second.email,
                        name: second.name,
                        password: second.password,
                        createdAt: second.createdAt.toISOString(),
                        updatedAt: second.updatedAt.toISOString(),
                    },
                ];

                expect(actual.body).toHaveLength(2);
                expect(actual.body).toEqual(expected);
            });

            test('should return 200 with requested page', async () => {
                const {app, users, token} = await setup(5);
                const [third, fourth] = users.slice(2, 4) as [
                    User,
                    User,
                ];

                const actual = await request(app)
                    .get('/api/v1/users')
                    .set('Cookie', [`jwt=${token}`])
                    .query({page: 2, pageSize: 2})
                    .expect(200);
                const expected = [
                    {
                        id: third.id,
                        email: third.email,
                        name: third.name,
                        createdAt: third.createdAt.toISOString(),
                        updatedAt: third.updatedAt.toISOString(),
                        password: third.password,
                    },
                    {
                        id: fourth.id,
                        email: fourth.email,
                        name: fourth.name,
                        createdAt: fourth.createdAt.toISOString(),
                        updatedAt: fourth.updatedAt.toISOString(),
                        password: fourth.password,
                    },
                ];

                expect(actual.body).toHaveLength(2);
                expect(actual.body).toEqual(expected);
            });

            test('should return 200 with default pagination parameters', async () => {
                const {app, users, token} = await setup(15);
                const firstTenUsers = users.slice(0, 10);

                const actual = await request(app)
                    .get('/api/v1/users')
                    .set('Cookie', [`jwt=${token}`])
                    .expect(200);
                const expected = firstTenUsers.map(user => ({
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    createdAt: user.createdAt.toISOString(),
                    updatedAt: user.updatedAt.toISOString(),
                    password: user.password,
                }));

                expect(actual.body).toHaveLength(10);
                expect(actual.body).toEqual(expected);
            });
        });
    });
});