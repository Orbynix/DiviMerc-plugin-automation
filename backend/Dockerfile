FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --production

COPY . .

RUN mkdir -p ./tests/generated ./reports ./logs ./screenshots

EXPOSE 5000

CMD ["npm", "start"]
