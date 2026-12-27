import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(async ({mode, command}) => {
  if (command === 'build') return {plugins:[react()]};
  const [{createMatchingApi}, {createSharedDataApi}] = await Promise.all([
    import('./server/matchingApi.js'), import('./server/sharedData.js')
  ]);
  const env = {...loadEnv(mode, process.cwd(), ''), ...process.env};
  const plugin = {name:'stayfinder-services', configureServer:attach, configurePreviewServer:attach};
  function attach(server) {
    const shared = createSharedDataApi(env.STAYFINDER_DB);
    server.middlewares.use(createMatchingApi(env.OPENAI_API_KEY, env.OPENAI_MODEL));
    server.middlewares.use(shared.middleware);
    server.httpServer?.once('close', () => shared.close());
  }
  return {plugins:[react(), plugin]};
});
