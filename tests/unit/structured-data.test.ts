import { describe, expect, it } from 'vitest';
import { personData, projectData, serializeStructuredData } from '../../src/lib/structured-data';

const person = {
  name: 'Örnek Kişi',
  headline: 'Örnek başlık',
  summary: 'Örnek özet',
  github: 'https://example.com/github',
  education: [
    { school: 'Örnek Üniversitesi', program: 'Bölüm' },
    { school: 'Örnek Lisesi', program: 'Sayısal', endedAt: '2023-06' },
  ],
  experience: [],
  volunteering: [],
  certificates: [],
  languages: [],
};

describe('personData', () => {
  it('süren öğrenimi mezuniyet gibi göstermez', () => {
    expect(personData(person, 'https://example.com/')).toEqual({
      '@type': 'Person',
      name: 'Örnek Kişi',
      description: 'Örnek özet',
      url: 'https://example.com/',
      sameAs: ['https://example.com/github'],
      affiliation: [{ '@type': 'EducationalOrganization', name: 'Örnek Üniversitesi' }],
      alumniOf: [{ '@type': 'EducationalOrganization', name: 'Örnek Lisesi' }],
    });
  });

  it('e-postayı arama motoru kaydına yazmaz', () => {
    const data = personData({ ...person, email: 'ornek@example.com' }, 'https://example.com/');
    expect(JSON.stringify(data)).not.toContain('ornek@example.com');
  });
});

describe('projectData', () => {
  const project = { title: 'Proje', summary: 'Özet', startedAt: '2025-02', links: {} };
  const context = { url: 'https://example.com/proje/', author: 'Örnek Kişi', keywords: ['C#'] };

  it('süren projede dönemi açık bırakır, olmayan bağlantıyı yazmaz', () => {
    const data = projectData(project, context);
    expect(data).toMatchObject({ '@type': 'CreativeWork', temporalCoverage: '2025-02/..' });
    expect(data).not.toHaveProperty('sameAs');
  });

  it('biten projede dönemi ve bağlantıları yazar', () => {
    const data = projectData(
      { ...project, endedAt: '2025-06', links: { repo: 'https://example.com/kod' } },
      context,
    );
    expect(data).toMatchObject({
      temporalCoverage: '2025-02/2025-06',
      sameAs: ['https://example.com/kod'],
    });
  });
});

describe('serializeStructuredData', () => {
  it('metindeki kapanış etiketi betiği kapatamaz', () => {
    const json = serializeStructuredData({ '@type': 'Person', name: '</script><b>' });
    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: '</script><b>',
    });
  });
});
