/**
 * Teknoloji logoları: Devicon v2.17.0, MIT (src/assets/logolar/LICENSE).
 * Gmail ve LinkedIn: gilbarbara/logos, CC0.
 */
const files = import.meta.glob<string>('../assets/logolar/*.svg', {
  eager: true,
  import: 'default',
  query: '?url',
});

/** Görünen ad -> dosya. .NET ailesinin kendi logosu olmayan parçaları .NET logosunu kullanır. */
const logos: Record<string, string> = {
  'C#': 'csharp',
  Java: 'java',
  JavaScript: 'javascript',
  TypeScript: 'typescript',
  Python: 'python',
  'ASP.NET Core': 'dotnet',
  'ASP.NET Core MVC': 'dotnet',
  '.NET MAUI': 'dotnet',
  SignalR: 'dotnet',
  WPF: 'dotnet',
  'Entity Framework Core': 'ef-core',
  RabbitMQ: 'rabbitmq',
  'Spring Boot': 'spring-boot',
  HTML: 'html',
  CSS: 'css',
  React: 'react',
  'Tailwind CSS': 'tailwind',
  'SQL Server': 'sql-server',
  'SQL Server Management Studio': 'sql-server',
  PostgreSQL: 'postgresql',
  MySQL: 'mysql',
  SQLite: 'sqlite',
  Git: 'git',
  GitHub: 'github',
  'GitHub Actions': 'github-actions',
  Docker: 'docker',
  Jira: 'jira',
  Postman: 'postman',
  'Visual Studio': 'visual-studio',
  'VS Code': 'vs-code',
  'IntelliJ IDEA': 'intellij',
  Gmail: 'gmail',
  LinkedIn: 'linkedin',
};

/** Logosu olmayan ad için `undefined` döner. */
export function logoUrl(name: string): string | undefined {
  const file = logos[name];
  if (!file) return undefined;
  const url = files[`../assets/logolar/${file}.svg`];
  if (!url) throw new Error(`${name} logosu bulunamadı: ${file}.svg`);
  return url;
}

const organizations = import.meta.glob<string>('../assets/kurumlar/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
});

/** Okul veya şirketin logosu. Adı yazılıp dosyası konmamış logo derlemeyi durdurur. */
export function organizationLogoUrl(name: string): string {
  const url = organizations[`../assets/kurumlar/${name}.webp`];
  if (!url) throw new Error(`Kurum logosu bulunamadı: ${name}.webp`);
  return url;
}
