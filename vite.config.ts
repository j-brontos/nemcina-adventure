import { execFileSync } from 'node:child_process';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [{
    name: 'deployment-version',
    generateBundle() {
      const commit = process.env.GITHUB_SHA || execFileSync('git', ['rev-parse', 'HEAD'], {encoding: 'utf8'}).trim();
      this.emitFile({type: 'asset', fileName: 'version.json', source: JSON.stringify({commit})});
    },
  }],
});
