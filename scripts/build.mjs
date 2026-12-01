import { readFile, rm, mkdir, writeFile, copyFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const assets = {};
for (const name of ['index.html', 'style.css', 'app.js']) {
  assets[name === 'index.html' ? '/' : '/' + name] = await read('web/' + name);
}
const entry = (await read('worker/index.js')).replace('/* BUILD_ASSETS */ null', () => JSON.stringify(assets));
await rm(new URL('dist/', root), {recursive:true,force:true});
await mkdir(new URL('dist/server/', root), {recursive:true});
await mkdir(new URL('dist/.openai/', root), {recursive:true});
await writeFile(new URL('dist/server/index.js', root), entry);
await copyFile(new URL('.openai/hosting.json', root), new URL('dist/.openai/hosting.json', root));
