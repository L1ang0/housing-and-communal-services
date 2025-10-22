const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    // Мы хотим проксировать ВСЕ запросы, которые начинаются с /api
    '/api', 
    createProxyMiddleware({
      target: 'http://localhost:8080', // Адрес вашего бэкенда
      changeOrigin: true,
      // ВАЖНО: Мы НЕ меняем путь. Как пришло /api/notifications/my, так и уйдет.
      // pathRewrite убираем, так как он не нужен и может быть причиной ошибки.
    })
  );
  
  // Дополнительно: прокси для аватарок, если они есть
  app.use(
    '/uploads',
    createProxyMiddleware({
      target: 'http://localhost:8080',
      changeOrigin: true,
    })
  );
};