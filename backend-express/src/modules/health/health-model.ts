import {prisma} from '@/config/database.js'

export class HealthModel {
    async getStatus() {
        try {
            await prisma.$queryRaw`SELECT 1`
            return {status: 'OK', db: 'connected'}
        } catch (error) {
            console.error('Health check error:', error)
            return {status: 'ERROR', db: 'disconnected'}
        }
    }
}