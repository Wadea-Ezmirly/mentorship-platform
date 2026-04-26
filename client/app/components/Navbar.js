'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: '🔍 Find Mentors' },
    { href: '/sessions', label: '🎥 My Sessions' },
    { href: '/dashboard', label: '📊 Dashboard' },
  ];

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 px-8 py-4 flex items-center justify-between">
      <Link href="/" className="text-blue-600 font-bold text-xl">
        MentorHub
      </Link>
      <div className="flex gap-6">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`text-sm font-medium transition-colors ${
              pathname === link.href
                ? 'text-blue-600 border-b-2 border-blue-600 pb-1'
                : 'text-gray-600 hover:text-blue-600'
            }`}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}