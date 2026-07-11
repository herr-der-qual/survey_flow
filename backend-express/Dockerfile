FROM node:22-alpine
RUN npm install -g nodemon
WORKDIR /app
COPY package.json .
COPY package-lock.json .
RUN npm install
COPY . .

ENTRYPOINT ["./entrypoint.sh"]