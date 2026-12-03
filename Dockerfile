FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build -- --configuration production

FROM nginx:alpine
# Copia la carpeta compilada de Angular (ajusta la ruta si en angular.json outputPath es dist/pausa-web/browser)
COPY --from=build /app/dist/pausa-web/browser /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]