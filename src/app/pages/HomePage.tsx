import { appConfig } from '@/config/app.config';

export function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 p-4 text-center">
      <title>{appConfig.name}</title>
      <h1 className="text-2xl font-semibold text-primary">{appConfig.name}</h1>
      <p className="text-muted">The project runs. The layout comes next.</p>
    </main>
  );
}
