# Étape 1 : Utiliser l'image Node.js pour construire et servir l'application
FROM node:20 AS development

# Définir le répertoire de travail dans le conteneur
WORKDIR /app

# Copier les fichiers package.json et package-lock.json
COPY package*.json ./

# Installer les dépendances
RUN npm install --legacy-peer-deps

# Copier le reste des fichiers dans le conteneur
COPY . .

# Exposer le port sur lequel Angular sera servi
EXPOSE 4200

# Commande pour lancer l'application en mode développement
CMD ["npm", "run", "start", "--", "--host=0.0.0.0", "--port=4200"]
