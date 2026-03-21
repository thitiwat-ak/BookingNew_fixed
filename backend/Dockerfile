FROM node:18

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5000

# ใช้ nodemon ตามที่คุณมีใน package.json เพื่อให้ restart เองเวลาแก้โค้ด
CMD ["npx", "nodemon", "index.js"]