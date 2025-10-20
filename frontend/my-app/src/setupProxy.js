const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api', // <-- Мы хотим проксировать только пути, начинающиеся с /api
    createProxyMiddleware({
      target: 'http://localhost:8080', // <-- Адрес вашего бэкенда
      changeOrigin: true,
    })
  );

  // ДОПОЛНИТЕЛЬНО: Прокси для загрузки аватарок
  // Я заметил, что у вас есть путь /uploads для аватарок. Его тоже нужно проксировать.
  app.use(
    '/uploads',
    createProxyMiddleware({
      target: 'http://localhost:8080',
      changeOrigin: true,
    })
  );
};