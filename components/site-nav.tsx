'use client';

import { usePathname } from 'next/navigation';
import { ArrowUpRight, Layers2, Workflow, ScanLine } from 'lucide-react';
export function SiteNav() {
  const path = usePathname();
  const links = [
    { href: '/', label: 'Portal Lookup', icon: ScanLine },
    { href: '/architecture', label: 'Architecture', icon: Workflow },
    { href: '/portal', label: 'Demo Portal', icon: ArrowUpRight },
  ];
  return (
    <header className="site-header">
      <div className="nav-inner">
        <a href="/" className="brand" aria-label="Portal Lookup Demo home">
          <span className="brand-mark">
            <Layers2 size={21} strokeWidth={1.8} />
          </span>
          <span>
            Portal Lookup<span className="brand-suffix"> Demo</span>
          </span>
        </a>
        <nav aria-label="Main navigation">
          {links.map(({ href, label, icon: Icon }) => (
            <a
              key={href}
              href={href}
              className={`nav-link ${path === href ? 'active' : ''}`}
              aria-current={path === href ? 'page' : undefined}
            >
              <Icon size={16} />
              {label}
            </a>
          ))}
        </nav>
        <span className="technical-badge">Upwork Technical Demo</span>
      </div>
    </header>
  );
}
