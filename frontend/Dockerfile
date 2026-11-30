# --- Derleme aşaması ---
FROM node:22-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
# npm ci hata verirse (platform paketleri eksikse) bunu "npm install" yap
RUN npm ci

COPY . .

# API adresi derleme sırasında koda gömülür (tarayıcı bu adrese istek atar)
ARG VITE_API_URL=http://localhost:5178
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# --- Çalıştırma aşaması ---
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
