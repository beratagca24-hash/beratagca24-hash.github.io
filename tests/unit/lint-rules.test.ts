import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const eslint = new ESLint();

async function brokenRules(code: string, filePath: string) {
  const results = await eslint.lintText(code, { filePath });
  return results.flatMap(({ messages }) => messages.map(({ ruleId }) => ruleId));
}

describe('three yalnızca src/scene içinden içe aktarılır (ADR-0003)', () => {
  it.each([
    ["export { Scene } from 'three';", 'no-restricted-imports'],
    ["export { Pass } from 'three/addons/postprocessing/Pass.js';", 'no-restricted-imports'],
    ["export const load = () => import('three');", 'no-restricted-syntax'],
    ["export const load = () => import('three/webgpu');", 'no-restricted-syntax'],
  ])('sayfa kodunda reddeder: %s', async (code, rule) => {
    expect(await brokenRules(code, 'src/lib/example.ts')).toEqual([rule]);
    expect(await brokenRules(code, 'src/scene/example.ts')).toEqual([]);
  });

  it('adı three ile başlayan başka paketi engellemez', async () => {
    const code = "export const load = () => import('threejs-benzeri');";
    expect(await brokenRules(code, 'src/lib/example.ts')).toEqual([]);
  });
});
