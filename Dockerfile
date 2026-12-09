FROM node:22-alpine
WORKDIR /app
COPY . .
EXPOSE 8060
CMD ["node", "src/cli.js", "serve", "--port", "8060"]