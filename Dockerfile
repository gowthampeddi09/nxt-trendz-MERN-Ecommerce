# Stage 1: Build React
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci


# Directly set the API URL (Minikube Build Workaround)
ENV REACT_APP_API_URL=http://127.0.0.1:5000/api

COPY . .
# Build the production bundle
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine
# Copy build output to Nginx html dir
COPY --from=build /app/build /usr/share/nginx/html
# Copy custom Nginx config for SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]