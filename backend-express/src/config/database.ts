import {PrismaClient, Prisma} from '@prisma/client';
import {PrismaPg} from '@prisma/adapter-pg'
import {Pool} from 'pg'

declare global {
    var prisma: PrismaClient | undefined
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
})

const adapter = new PrismaPg(pool);

export const prisma = globalThis.prisma || new PrismaClient({
    adapter,
    log: [
        {emit: 'event', level: 'query'},
        {emit: 'event', level: 'info'},
        {emit: 'event', level: 'warn'},
        {emit: 'event', level: 'error'},
    ],
})

prisma.$connect()
    .then(() => {
        console.log('Database connected successfully');
    })
    .catch((error: unknown) => {
        console.error('Database connection failed:', error);
        process.exit(1);
    });

// @ts-ignore
prisma.$on('query', (e: Prisma.QueryEvent) => {
    console.log('Query:', e.query);
    console.log('Duration:', e.duration, 'ms');
});

// @ts-ignore
prisma.$on('error', (e: Prisma.LogEvent) => {
    console.error('Prisma error:', e.message);
});

if (process.env.NODE_ENV !== 'production') {
  globalThis.prisma = prisma;
}