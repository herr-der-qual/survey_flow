import {createId} from '@paralleldrive/cuid2';
import {describe, expect, test} from 'vitest';

import {
    getIsPasswordValid,
    hashPassword,
    generateJwtToken
} from './authentication-utils.js'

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
        const jwtToken = generateJwtToken(user);

        const actual = jwtToken.startsWith('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9');
        const expected = true;

        expect(actual).toEqual(expected);
    });
});
