import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: [
        'index.html',
        'projects.html',
        'project.html',
        'updates.html',
        'update.html',
        'contact.html',
        'admin/index.html',
        'admin/projects.html',
        'admin/updates.html',
        'admin/messages.html'
      ]
    }
  }
});
