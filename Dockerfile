FROM node:22-alpine
WORKDIR /app
COPY server.js ./
COPY public ./public
RUN mkdir -p data
EXPOSE 8080
CMD ["node", "server.js"]
