import request from 'supertest'
import { describe, expect, test } from 'vitest'

import {createApp} from "@/app.js";

describe('api/v1/health', () => {
    test('should return response with status 200', async () => {
        const app = createApp()

        const actual = await request(app).get('/api/v1/health').expect(200)

        expect(actual.body.status, 'OK')
        expect(actual.body.db, 'connected')
    })
})