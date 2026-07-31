import {prisma} from '@/config/database.js'
import {hashRefreshToken} from "@/modules/authentication/authentication-utils.js";
import {handlePrismaError} from "@/utils/prisma-errors.js";


export class RefreshTokenFacade {
    @handlePrismaError
    async save(data: {token: string, userId: string, expiresAt: Date}) {
        return prisma.refreshToken.create({
            data: {
                token: data.token,
                userId: data.userId,
                expiresAt: data.expiresAt,
            }
        })
    }

    @handlePrismaError
    async getByToken(token: string) {
        const hashedToken = hashRefreshToken(token)

        return prisma.refreshToken.findUnique({where: {token: hashedToken}})
    }

    @handlePrismaError
    async getByUserId(userId: string) {
        return prisma.refreshToken.findFirstOrThrow({where: {userId: userId}})
    }

    @handlePrismaError
    async deleteByToken(token: string) {
        const hashedToken = hashRefreshToken(token)

        return prisma.refreshToken.deleteMany({where: {token: hashedToken}})
    }

    @handlePrismaError
    async revokeByToken(token: string) {
        return prisma.refreshToken.update({
            where: { token },
            data: { revokedAt: new Date() },
        });
    }

    @handlePrismaError
    async deleteAll() {
        return prisma.refreshToken.deleteMany({})
    }
}

export const refreshTokenFacade = new RefreshTokenFacade()
