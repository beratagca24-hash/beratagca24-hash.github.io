import { describe, expect, it } from 'vitest';
import skills from '../../src/content/skills.json';
import { contacts } from '../../src/lib/contact';
import { logoUrl, organizationLogoUrl } from '../../src/lib/logos';
import { profile } from '../../src/lib/profile';

describe('logoUrl', () => {
  it('logosu olan teknolojinin dosyasını verir', () => {
    expect(logoUrl('C#')).toBeTruthy();
    expect(logoUrl('ASP.NET Core')).toBe(logoUrl('SignalR'));
  });

  it('logosu olmayan ad için boş döner', () => {
    expect(logoUrl('MVVM')).toBeUndefined();
  });

  it('yetenek ve iletişim listesindeki bütün adlarda dosyayı bulur', () => {
    expect(contacts.every(({ logo }) => logo)).toBe(true);
    expect(() => skills.map(({ name }) => logoUrl(name))).not.toThrow();
  });
});

describe('organizationLogoUrl', () => {
  it('profildeki kurumların dosyasını bulur, olmayan dosyada durur', () => {
    const names = [...profile.education, ...profile.experience, ...profile.volunteering].flatMap(
      ({ logo }) => logo ?? [],
    );
    expect(names).toEqual(['beykent', 'ome', 'micronstack', 'ubmk']);
    for (const name of names) expect(organizationLogoUrl(name)).toBeTruthy();
    expect(() => organizationLogoUrl('olmayan')).toThrow('olmayan.webp');
  });
});
