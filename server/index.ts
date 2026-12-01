import { createApp } from './app.js';
import { config } from './config.js';

createApp().listen(config.port, '127.0.0.1', () => {
  console.log(`Shop API listening on http://127.0.0.1:${config.port} (product cache ttl ${config.cacheTtlSeconds}s)`);
});
