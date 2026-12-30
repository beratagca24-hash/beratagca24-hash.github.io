import { logoUrl } from './logos';
import { profile } from './profile';

export interface Contact {
  /** Bağlantının yalnız logoyla gösterildiği yerde de okunan adı. */
  name: string;
  /** Düğmedeki yazı. */
  action: string;
  href: string;
  logo: string | undefined;
}

/** Profilde bulunan iletişim yolları; olmayan yol listeye girmez (BR-07). */
export const contacts: readonly Contact[] = [
  ...(profile.email
    ? [
        {
          name: 'E-posta',
          action: 'E-posta gönder',
          href: `mailto:${profile.email}`,
          logo: logoUrl('Gmail'),
        },
      ]
    : []),
  ...(profile.linkedin
    ? [
        {
          name: 'LinkedIn',
          action: 'LinkedIn profilim',
          href: profile.linkedin,
          logo: logoUrl('LinkedIn'),
        },
      ]
    : []),
  { name: 'GitHub', action: 'GitHub profilim', href: profile.github, logo: logoUrl('GitHub') },
];
