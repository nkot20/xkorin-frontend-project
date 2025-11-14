# Étape 1 : Build Angular app
FROM node:20 AS build

WORKDIR /app
COPY package*.json ./
RUN npm ci --legacy-peer-deps

COPY . .
RUN npm run build -- --configuration production

# Étape 2 : Nginx pour servir les fichiers statiques
FROM nginx:stable-alpine

# Supprimer la config par défaut de Nginx
RUN rm -rf /usr/share/nginx/html/*

# Copier le build Angular vers le dossier web de Nginx
COPY --from=build /app/dist/ /usr/share/nginx/html

# Exposer le port HTTP
EXPOSE 80

# Démarrer Nginx
CMD ["nginx", "-g", "daemon off;"]
