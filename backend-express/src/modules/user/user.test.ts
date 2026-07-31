import {JWT_ACCESS_TOKEN} from "@/modules/authentication/authentication-const.js";
import {createId} from '@paralleldrive/cuid2';
import type {User} from '@prisma/client';
import request from 'supertest';
import {beforeEach, describe, expect, test} from 'vitest';

import {createApp} from '@/app.js';

import {
    generateAccessToken,
} from '@/modules/authentication/authentication-utils.js';
import {createUser} from './user-factories.js';
import {userFacade} from './user-facade.js';

beforeEach(async () => {
    await userFacade.deleteAll()
})

async function setup(numberOfProfiles = 1) {
    const app = createApp();

    const users: User[] = [];
    const now = new Date();
    for (let i = 0; i < numberOfProfiles; i += 1) {
        const createdAt = new Date(now.getTime() + i);
        const updatedAt = new Date(now.getTime() + i);

        const user = await userFacade.save(
            createUser({createdAt, updatedAt}),
        );
        users.push(user);
    }

    const token = generateAccessToken(users[0]!);

    return {
        app,
        token,
        users: users.sort(
            (a: User, b: User) => b.createdAt.getTime() - a.createdAt.getTime(),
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
                    .set('Cookie', [`${JWT_ACCESS_TOKEN}=${token}`])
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
                const [third, fourth] = users.slice(2, 4) as [User, User,];

                const actual = await request(app)
                    .get('/api/v1/users')
                    .set('Cookie', [`${JWT_ACCESS_TOKEN}=${token}`])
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
                    .set('Cookie', [`${JWT_ACCESS_TOKEN}=${token}`])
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

    describe('/:id', () => {
        describe('GET', () => {
            test('should return 401 for unauthenticated request', async () => {
                const {app, users} = await setup();
                const [user] = users as [User]

                const {status: actual} = await request(app).get(`/api/v1/users/${user.id}`);

                expect(actual).toEqual(401)
            })

            test('should return 200 and user', async () => {
                const {app, users, token} = await setup();
                const [user] = users as [User]

                const actual = await request(app)
                    .get(`/api/v1/users/${user.id}`)
                    .set('Cookie', [`${JWT_ACCESS_TOKEN}=${token}`])
                    .expect(200);

                const expected = {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    createdAt: user.createdAt.toISOString(),
                    updatedAt: user.updatedAt.toISOString(),
                    password: user.password,
                }
                expect(actual.body).toEqual(expected);
            })

            test('should return 404 for non existent id', async () => {
                const {app, token} = await setup();
                const nonExistentId = createId();
                const actual = await request(app)
                    .get(`/api/v1/users/${nonExistentId}`)
                    .set('Cookie', [`${JWT_ACCESS_TOKEN}=${token}`])
                    .expect(404);
                const expected = {message: 'Not Found'};

                expect(actual.body).toEqual(expected);
            })
        })

        describe('PATCH', () => {
            test('should return 401 for non authenticated request', async () => {
                const {app, users} = await setup();
                const [user] = users as [User]
                const updates = {name: 'Updated name'}

                await request(app)
                    .patch(`/api/v1/users/${user.id}`)
                    .send(updates)
                    .expect(401)
            })

            test('should return 200 and updated user for valid data', async () => {
                const {app, users, token} = await setup();
                const [user] = users as [User]

                const updates = {name: 'Updated name'}
                const actual = await request(app)
                    .patch(`/api/v1/users/${user.id}`)
                    .set('Cookie', [`${JWT_ACCESS_TOKEN}=${token}`])
                    .send(updates)
                    .expect(200)
                const expected = {
                    id: user.id,
                    email: user.email,
                    name: updates.name,
                    createdAt: user.createdAt.toISOString(),
                    updatedAt: actual.body.updatedAt,
                    password: user.password,
                }

                expect(actual.body).toEqual(expected)
            })

            test('should return 404 for non existent id', async () => {
                const {app, token} = await setup();
                const updates = {name: 'Updated name'}
                const nonExistentId = createId()

                const actual = await request(app)
                    .patch(`/api/v1/users/${nonExistentId}`)
                    .set('Cookie', [`${JWT_ACCESS_TOKEN}=${token}`])
                    .send(updates)
                    .expect(404)
                const expected = {message: 'Not Found'};

                expect(actual.body).toEqual(expected)
            })

            test('should return 400 for empty data', async () => {
                const {app, users, token} = await setup();
                const [user] = users as [User]

                const actual = await request(app)
                    .patch(`/api/v1/users/${user.id}`)
                    .set('Cookie', [`${JWT_ACCESS_TOKEN}=${token}`])
                    .send({})
                    .expect(400)
                const expected = {message: 'No valid fields to update'};

                expect(actual.body).toEqual(expected)
            })

            test('should return 400 for trying to update id', async () => {
                const {app, users, token} = await setup()
                const [user] = users as [User]

                const updates = {id: 'new-id'}
                const actual = await request(app)
                    .patch(`/api/v1/users/${user.id}`)
                    .set('Cookie', [`${JWT_ACCESS_TOKEN}=${token}`])
                    .send(updates)
                    .expect(400)
                const expected = {
                    message: 'Bad Request',
                    errors: [
                        {
                            code: 'invalid_type',
                            expected: 'never',
                            message: 'Invalid input: expected never, received string',
                            path: ['id'],
                        },
                    ],
                }

                expect(actual.body).toEqual(expected);
            })

            test('should return 404 when no id', async () => {
                const {app, token} = await setup();
                const updates = {name: 'Updated Name'};

                const actual = await request(app)
                    .patch('/api/v1/users/')
                    .set('Cookie', [`${JWT_ACCESS_TOKEN}=${token}`])
                    .send(updates);
                const expected = 404;

                expect(actual.status).toEqual(expected);
            })
        })

        describe('DELETE', () => {
            test('should return 401 for non authenticated user', async () => {
                const {app, users} = await setup();
                const [user] = users as [User];

                const {status: actual} = await request(app).delete(
                    `/api/v1/users/${user.id}`,
                );
                const expected = 401;

                expect(actual).toEqual(expected);
            });

            test('should return 204', async () => {
                const {app, users, token} = await setup();
                const [user] = users as [User];

                await request(app)
                    .delete(`/api/v1/users/${user.id}`)
                    .set('Cookie', [`${JWT_ACCESS_TOKEN}=${token}`])
                    .expect(204);
            });

            test('should return 404 if user does not exist', async () => {
                const {app, token} = await setup();
                const nonExistentId = createId();

                const actual = await request(app)
                    .delete(`/api/v1/users/${nonExistentId}`)
                    .set('Cookie', [`${JWT_ACCESS_TOKEN}=${token}`])
                    .expect(404);
                const expected = {message: 'Not Found'};

                expect(actual.body).toEqual(expected);
            });

            test('should return 404 when no id', async () => {
                const {app, token} = await setup();

                const actual = await request(app)
                    .delete('/api/v1/users/')
                    .set('Cookie', [`${JWT_ACCESS_TOKEN}=${token}`]);
                const expected = 404;

                expect(actual.status).toEqual(expected);
            });
        });
    })
})
