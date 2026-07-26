import {prisma} from "@/config/database.js";

import type {Prisma, User} from '@prisma/client';


export class UserFacade {
    async save(user: Prisma.UserCreateInput) {
        return prisma.user.create({data: user})
    }

    async retrieveById(id: User['id']) {
        return prisma.user.findUnique({where: {id}})
    }

    async retrieveByEmail(email: User['email']) {
        return prisma.user.findUnique({where: {email}})
    }

    async retrieveMany({page = 1, pageSize = 10}: { page?: number, pageSize?: number }) {
        const skip = (page - 1) * pageSize;

        return prisma.user.findMany({
            skip,
            take: pageSize,
            orderBy: {createdAt: 'desc'},
        });
    }

    async update({id, data}: { id: User['id'], data: Prisma.UserUpdateInput }) {
        return prisma.user.update({where: {id}, data})
    }

    async delete({id}: { id: User['id'] }) {
        return prisma.user.deleteMany({where: {id}})
    }
}

export const userFacade = new UserFacade()