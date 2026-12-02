import React from 'react';
import {PROFILE_DATA} from '../data/profile';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#090D16] py-10 text-[#CBD5E1]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center lg:px-8">
        <div>
          <p className="font-serif-display text-lg font-semibold text-[#F8F6F0]">
            {PROFILE_DATA.fullName}
          </p>
          <p className="mt-1 text-xs text-[#94A3B8]">
            © {new Date().getFullYear()} Abhishek Kumar Chaurasiya · Birgunj &amp; Kathmandu, Nepal
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#CBD5E1]">
          {PROFILE_DATA.socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap transition-colors hover:text-[#C8A25A] hover:underline hover:underline-offset-4"
            >
              {social.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};
