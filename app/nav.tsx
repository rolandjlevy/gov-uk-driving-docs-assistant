'use client';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Ask', match: (p: string) => p === '/' },
  { href: '/evals', label: 'Evals', match: (p: string) => p.startsWith('/evals') },
  { href: '/#how', label: 'How it works', match: () => false },
];

export function Nav() {
  const path = usePathname() ?? '/';
  return (
    <nav aria-label="Main">
      {LINKS.map((l) => {
        const current = l.match(path);
        return <a key={l.href} href={l.href} aria-current={current ? 'page' : undefined} className={current ? 'on' : undefined}>{l.label}</a>;
      })}
    </nav>
  );
}
