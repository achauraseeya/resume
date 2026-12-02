import React from 'react';
import {Lock, PenSquare} from 'lucide-react';
import {useSiteContent} from '../context/SiteContentContext';

interface FooterProps {
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({onOpenAdmin}) => {
  const {content, isAdmin} = useSiteContent();
  const {brand, contact} = content;

  return (
    <footer className="bg-[#090D16] py-10 text-[#CBD5E1]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center lg:px-8">
        <div>
          <p className="font-serif-display text-lg font-semibold text-[#F8F6F0]">
            {brand.fullName}
          </p>
          <p className="mt-1 text-xs text-[#94A3B8]">
            © {new Date().getFullYear()} {brand.copyrightName} · {brand.footerLocation}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#CBD5E1]">
          {contact.socials.map((social) => (
            <a
              key={social.id || social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap transition-colors hover:text-[#C8A25A] hover:underline hover:underline-offset-4"
            >
              {social.label}
            </a>
          ))}

          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-[#94A3B8] transition-colors hover:border-[#C8A25A] hover:text-[#C8A25A]"
          >
            {isAdmin ? (
              <>
                <PenSquare className="h-3 w-3 text-[#C8A25A]" aria-hidden="true" />
                <span className="text-[#C8A25A]">Open Editor</span>
              </>
            ) : (
              <>
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>Admin</span>
              </>
            )}
          </button>
        </div>
      </div>
    </footer>
  );
};
