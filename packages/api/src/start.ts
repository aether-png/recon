import { createApi } from './server.js';
const app = await createApi();
await app.listen({ port: Number(process.env.PORT || 3001), host: '127.0.0.1' });
