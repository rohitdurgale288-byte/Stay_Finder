import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

const css = {postcss:{plugins:[tailwindcss({content:['./index.html','./src/**/*.{js,jsx}'],theme:{extend:{}},plugins:[]}),autoprefixer()]}};

export default defineConfig(async ({mode, command}) => {
  if (command === 'build') return {plugins:[react()], css};
  const {createMatchingApi, createSharedDataApi} = await import('./server/services.js');
  const env = {...loadEnv(mode, process.cwd(), ''), ...process.env};
  const plugin = {name:'stayfinder-services', configureServer:attach, configurePreviewServer:attach};
  function attach(server) {
    const shared = createSharedDataApi(env.STAYFINDER_DB);
    server.middlewares.use(createMatchingApi(env.OPENAI_API_KEY, env.OPENAI_MODEL));
    server.middlewares.use(shared.middleware);
    server.httpServer?.once('close', () => shared.close());
  }
  return {plugins:[react(), plugin], css};
});
