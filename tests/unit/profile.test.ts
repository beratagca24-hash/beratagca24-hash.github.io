import { describe, expect, it } from 'vitest';
import { educationPeriod, educationTitle, profile } from '../../src/lib/profile';
import { profileSchema } from '../../src/lib/profile-schema';

const valid = {
  name: 'Örnek Kişi',
  headline: 'Örnek başlık',
  summary: 'Örnek özet',
  github: 'https://example.com/github',
  education: [{ school: 'Örnek Üniversitesi', program: 'Örnek Bölüm' }],
};
const messages = (data: unknown) => {
  const result = profileSchema.safeParse(data);
  return result.success ? [] : result.error.issues.map(({ path }) => path.join('.'));
};

describe('profileSchema', () => {
  it('yalnızca zorunlu alanlarla geçer, listeler boş kalır', () => {
    expect(profileSchema.parse(valid)).toMatchObject({
      experience: [],
      volunteering: [],
      certificates: [],
      languages: [],
    });
  });

  it('telefon ve adres gibi tanımsız alanları reddeder', () => {
    expect(profileSchema.safeParse({ ...valid, phone: '000' }).success).toBe(false);
    expect(profileSchema.safeParse({ ...valid, address: 'Örnek' }).success).toBe(false);
  });

  it.each([
    [{ email: 'e-posta değil' }, 'email'],
    [{ linkedin: 'http://example.com' }, 'linkedin'],
    [{ cv: 'Berat CV.pdf' }, 'cv'],
    [{ cv: '../gizli.pdf' }, 'cv'],
    [{ education: [] }, 'education'],
  ])('%o değerini reddeder', (change, field) => {
    expect(messages({ ...valid, ...change })).toEqual([field]);
  });

  it('tarih sırası ve mezuniyet çelişkisini yakalar', () => {
    const school = { school: 'Okul', program: 'Bölüm' };
    expect(
      messages({ ...valid, education: [{ ...school, startedAt: '2024-09', endedAt: '2023-06' }] }),
    ).toEqual(['education.0.endedAt']);
    expect(
      messages({ ...valid, education: [{ ...school, endedAt: '2024-06', expectedAt: '2025-06' }] }),
    ).toEqual(['education.0.expectedAt']);
    const job = { company: 'Şirket', role: 'Rol', highlights: ['Yapılan iş'] };
    expect(
      messages({ ...valid, experience: [{ ...job, startedAt: '2025-02', endedAt: '2025-01' }] }),
    ).toEqual(['experience.0.endedAt']);
    expect(
      messages({
        ...valid,
        experience: [{ ...job, startedAt: '2025-02-10', endedAt: '2025-02-09' }],
      }),
    ).toEqual(['experience.0.endedAt']);
    expect(
      messages({ ...valid, experience: [{ ...job, startedAt: '2025-02-10', endedAt: '2025-02' }] }),
    ).toEqual([]);
    expect(messages({ ...valid, experience: [{ ...job, startedAt: '2025-02-30' }] })).toEqual([
      'experience.0.startedAt',
    ]);
  });
});

describe('öğrenim metni', () => {
  const school = { school: 'Okul', program: 'Bölüm' };

  it('mezun ve öğrenciyi ayırır', () => {
    expect(educationTitle(school)).toBe('Okul, Bölüm öğrencisi');
    expect(educationTitle({ ...school, endedAt: '2024-06' })).toBe('Okul, Bölüm mezunu');
  });

  it('yalnızca bilinen tarihleri yazar', () => {
    expect(educationPeriod(school)).toBe('');
    expect(educationPeriod({ ...school, startedAt: '2023-09', expectedAt: '2027-06' })).toBe(
      'Eylül 2023 – Haziran 2027',
    );
    expect(educationPeriod({ ...school, startedAt: '2023', expectedAt: '2027' })).toBe(
      '2023 – 2027',
    );
    expect(educationPeriod({ ...school, startedAt: '2023-10-02' })).toBe('2 Ekim 2023 – sürüyor');
    expect(educationPeriod({ ...school, startedAt: '2019-09', endedAt: '2023-06' })).toBe(
      'Eylül 2019 – Haziran 2023',
    );
  });
});

it('yayındaki profil geçerlidir', () => {
  expect(profile.name).toBe('Berat Ağca');
});
