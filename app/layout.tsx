import type { ReactNode } from 'react';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';
import { Nav } from './nav';

const DESCRIPTION = 'Answers UK driving questions from GOV.UK pages, cites the page, and says so when it is not covered. Unofficial demo.';
export const metadata = {
  title: { default: 'GOV.UK driving docs assistant', template: '%s · GOV.UK driving docs assistant' },
  description: DESCRIPTION,
  openGraph: { title: 'GOV.UK driving docs assistant', description: DESCRIPTION, type: 'website', locale: 'en_GB' },
  twitter: { card: 'summary_large_image', title: 'GOV.UK driving docs assistant', description: DESCRIPTION },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <header className="top">
          <a href="/" className="brand"><img src="/logo.png" alt="" width={36} height={36} className="logo" />Driving docs assistant</a>
          <Nav />
        </header>
        <main>{children}</main>
        <footer>
          <p>Unofficial demo. Not affiliated with GOV.UK or the DVLA. Answers may be out of date: always check the linked page.</p>
          Page text is from GOV.UK under the <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">Open Government Licence v3.0</a>.
          {' '}<a href="https://github.com/rolandjlevy/gov-uk-driving-docs-assistant">Source</a>
        </footer>
      </body>
    </html>
  );
}
