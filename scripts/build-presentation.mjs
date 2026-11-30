import { cp, mkdir, rm } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const output = new URL('.local/presentation/', root);

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(new URL('presentation/', root), output, { recursive: true });
await cp(new URL('dist/', root), new URL('mvp/', output), { recursive: true });
console.log('발표자료 빌드 완료 · .local/presentation');
