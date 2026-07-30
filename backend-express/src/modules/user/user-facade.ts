import {prisma} from "@/config/database.js";
import {handlePrismaError} from "@/utils/prisma-errors.js";

import type {Prisma, User} from '@prisma/client';


export class UserFacade {
    @handlePrismaError
    async save(user: Prisma.UserCreateInput) {
        return prisma.user.create({data: user})
    }

    @handlePrismaError
    async retrieveById(id: User['id']) {
        return prisma.user.findUnique({where: {id}})
    }

    @handlePrismaError
    async retrieveByEmail(email: User['email']) {
        return prisma.user.findUnique({where: {email}})
    }

    @handlePrismaError
    async retrieveMany({page = 1, pageSize = 10}: { page?: number, pageSize?: number }) {
        const skip = (page - 1) * pageSize;

        return prisma.user.findMany({
            skip,
            take: pageSize,
            orderBy: {createdAt: 'desc'},
        });
    }

    @handlePrismaError
    async update({id, data}: { id: User['id'], data: Prisma.UserUpdateInput }) {
        return prisma.user.update({where: {id}, data})
    }

    @handlePrismaError
    async delete({id}: { id: User['id'] }) {
        return prisma.user.deleteMany({where: {id}})
    }

    @handlePrismaError
    async deleteAll() {
        return prisma.user.deleteMany({});
    }
}

export const userFacade = new UserFacade()