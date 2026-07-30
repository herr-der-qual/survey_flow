import {Prisma} from '@prisma/client';

export class NotFoundError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'NotFoundError';
    }
}

export class ConflictError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'ConflictError';
    }
}

export class ValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'ValidationError';
    }
}

export function handlePrismaError(
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (this: any, ...args: any[]) {
        try {
            return await originalMethod.apply(this, args);
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError) {
                switch (error.code) {
                    case 'P2025':
                        throw new NotFoundError('Record not found');
                    case 'P2002':
                        throw new ConflictError('Duplicate entry');
                    case 'P2003':
                        throw new ValidationError('Foreign key constraint failed');
                    case 'P2010':
                        throw new ValidationError('Raw query error');
                    default:
                        throw error;
                }
            }

            throw error;
        }
    };
}