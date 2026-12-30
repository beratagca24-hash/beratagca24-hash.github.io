import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { contentDir } from './lib/content-dir';
import { competitionSchema, projectSchema, skillSchema } from './lib/content-schema';

/** Dosya adı kalıcı adrestir: küçük harf, Türkçe karaktersiz, tireli. */
function slugFromFile({ entry }: { entry: string }): string {
  const slug = entry.replace(/\.md$/, '');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`"${entry}" geçersiz dosya adı, örnek biçim: seller-system.md`);
  }
  return slug;
}

const markdown = (folder: string) =>
  glob({ pattern: '*.md', base: `./${contentDir}/${folder}`, generateId: slugFromFile });

const projects = defineCollection({
  loader: markdown('projects'),
  schema: ({ image }) => projectSchema(image(), reference('skills')),
});

const competitions = defineCollection({
  loader: markdown('competitions'),
  schema: ({ image }) => competitionSchema(image(), reference('skills'), reference('projects')),
});

const skills = defineCollection({
  loader: file('src/content/skills.json'),
  schema: skillSchema,
});

export const collections = { projects, competitions, skills };
