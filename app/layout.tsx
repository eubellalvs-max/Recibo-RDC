import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/lib/theme';

export const metadata: Metadata = {
  title: 'ABEAS | Sistema de Recibos & RDC',
  description:
    'Plataforma institucional ABEAS para emissão e gestão de Recibos, Recibos Médicos e RDC com preenchimento automático por extenso, controle de empresas e numeração sequencial.',
  openGraph: {
    title: 'ABEAS | Sistema de Recibos & RDC',
    description:
      'Plataforma institucional ABEAS para emissão e gestão de Recibos, Recibos Médicos e RDC com preenchimento automático por extenso, controle de empresas e numeração sequencial.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ABEAS | Sistema de Recibos & RDC',
    description:
      'Plataforma institucional ABEAS para emissão e gestão de Recibos, Recibos Médicos e RDC com preenchimento automático por extenso, controle de empresas e numeração sequencial.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className="light"
      style={{ colorScheme: 'light' }}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.remove('dark');document.documentElement.classList.add('light');document.documentElement.style.colorScheme='light';try{localStorage.removeItem('recibo_rdc_theme');}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen bg-[#f4f7fb] text-slate-900 font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
