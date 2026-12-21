import { app } from './app.js';
import { config } from './config.js';
import { setupDb } from './setupDb.js';

await setupDb();

app.listen(config.port, (error) => {
  if (error) throw error;
  console.log(`API disponible en http://localhost:${config.port}/api/posts`);
});
