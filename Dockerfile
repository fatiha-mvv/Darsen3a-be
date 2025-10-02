# ========================================
# Dockerfile pour développement NestJS
# ========================================
FROM node:20-alpine

WORKDIR /app

# Installer les dépendances système si nécessaire
RUN apk add --no-cache bash

# Copier les fichiers de dépendances
COPY package*.json ./

# Installer toutes les dépendances (dev incluses)
RUN npm install

# Copier le code source
COPY . .

# Exposer le port
EXPOSE 3000

# Commande de développement avec hot-reload
CMD ["npm", "run", "start:dev"]