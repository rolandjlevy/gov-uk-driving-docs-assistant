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
  twitter: { card: 'summary', title: 'GOV.UK driving docs assistant', description: DESCRIPTION },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <header className="top">
          <a href="/" className="brand"><span className="logo" aria-hidden="true">D</span>Driving docs assistant</a>
          <Nav />
        </header>
        <div className="banner" role="note">
          Unofficial demo. Not affiliated with GOV.UK or the DVLA. Answers come from published GOV.UK pages and may be out of date: always check the linked page.
        </div>
        <main>{children}</main>
        <footer>
          Page text is from GOV.UK under the <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">Open Government Licence v3.0</a>.
          {' '}<a href="https://github.com/rolandjlevy/gov-uk-driving-docs-assistant">Source</a>
        </footer>
      </body>
    </html>
  );
}
