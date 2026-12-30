/** Sayfaların içeriğe tek erişim noktası. Buradan taslak dönmez. */
import { getCollection, type CollectionEntry } from 'astro:content';
import {
  isPublished,
  requireEntry,
  sortCompetitions,
  sortProjects,
  type Published,
} from './content-rules';

export type Project = Published<CollectionEntry<'projects'>>;
export type Competition = Published<CollectionEntry<'competitions'>>;
export type Skill = CollectionEntry<'skills'>;

export async function getProjects(): Promise<Project[]> {
  const projects = await getCollection('projects');
  return sortProjects(projects.filter(isPublished<CollectionEntry<'projects'>>));
}

export async function getCompetitions(): Promise<Competition[]> {
  const competitions = await getCollection('competitions');
  return sortCompetitions(competitions.filter(isPublished<CollectionEntry<'competitions'>>));
}

export async function getSkills(): Promise<Skill[]> {
  const skills = await getCollection('skills');
  return skills.toSorted((a, b) => a.data.name.localeCompare(b.data.name, 'tr'));
}

export async function getSkillNames({ id, data }: Project | Competition): Promise<string[]> {
  const skills = await getSkills();
  return data.skills.map((skill) => requireEntry(skills, skill.id, id).data.name);
}

/** Yarışmanın projesi taslaksa bağlantı gösterilmez (BR-08). */
export async function getRelatedProject({ id, data }: Competition): Promise<Project | undefined> {
  if (!data.project) return undefined;
  const project = requireEntry(await getCollection('projects'), data.project.id, id);
  return isPublished(project) ? project : undefined;
}

export async function getRelatedCompetitions({ id }: Project): Promise<Competition[]> {
  const competitions = await getCompetitions();
  return competitions.filter(({ data }) => data.project?.id === id);
}
