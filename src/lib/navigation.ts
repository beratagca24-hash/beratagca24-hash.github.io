import { getCompetitions, getProjects } from './content';
import { cvUrl } from './profile';

export interface NavigationLink {
  href: string;
  label: string;
}

/** Üst menü ve 404 aynı listeyi kullanır. İçeriği olmayan bölüm listeye girmez (BR-07). */
export async function getNavigation(): Promise<NavigationLink[]> {
  const [projects, competitions] = await Promise.all([getProjects(), getCompetitions()]);
  return [
    ...(projects.length > 0 ? [{ href: '/projeler/', label: 'Projeler' }] : []),
    ...(competitions.length > 0 ? [{ href: '/yarismalar/', label: 'Yarışmalar' }] : []),
    { href: '/hakkimda/', label: 'Hakkımda' },
    ...(cvUrl ? [{ href: cvUrl, label: 'CV' }] : []),
  ];
}
