import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/components/AppProvider';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Sabiduría Bíblica — Sistema de Juegos Educativos Bíblicos',
  description:
    'Plataforma EdTech gamificada bilingüe (ES/EN) para aprender la Biblia jugando: trivia, versículos por completar, pistas, línea de tiempo, memoria y verdadero/falso.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col antialiased">
        <AppProvider>
          <Navbar />
          <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
          <footer className="border-t border-parchment-200 dark:border-slate-800 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
            <p>
              Sabiduría Bíblica • Open Source EdTech • Textos bíblicos de dominio público (RVR1909 / KJV)
            </p>
          </footer>
        </AppProvider>
      </body>
    </html>
  );
}
