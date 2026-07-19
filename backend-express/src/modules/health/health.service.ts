import {prisma} from '@/config/database.js'

export class HealthService {
    async getStatus() {
        try {
            await prisma.$queryRaw`SELECT 1`
            return {status: 'OK', db: 'connected'}
        } catch {
            return {status: 'ERROR', db: 'disconnected'}
        }
    }
}