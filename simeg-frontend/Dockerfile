# Stage 1: Build Angular application
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# Build command may vary, using 'ng build --configuration production' as default
RUN npm run build -- --configuration production

# Stage 2: Serve with Nginx
FROM nginx:stable-alpine
# Copy the custom Nginx config (we will create this)
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Copy built files from 'dist/' directory
# Note: 'simeg-frontend' might vary depending on project name in angular.json
COPY --from=build /app/dist/simeg-frontend/browser /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
