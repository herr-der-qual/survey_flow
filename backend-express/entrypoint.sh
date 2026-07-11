#!/bin/sh
sleep 5

npx prisma migrate deploy
npx prisma generate
npm run dev