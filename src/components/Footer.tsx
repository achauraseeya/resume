import React from 'react';
import {Lock, PenSquare} from './Icons';
import {useSiteContent} from '../context/SiteContentContext';

interface FooterProps {
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({onOpenAdmin}) => {
  const {content, isAdmin} = useSiteContent();
  const {brand, contact} = content;

  return (
    <footer className="site-footer">
      <div className="section-container footer-inner">
        <div>
          <p className="footer-brand">
            {brand.fullName}
          </p>
          <p className="footer-copyright">
            © {new Date().getFullYear()} {brand.copyrightName} · {brand.footerLocation}
          </p>
        </div>

        <div className="footer-links">
          {contact.socials.map((social) => (
            <a
              key={social.id || social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-link"
            >
              {social.label}
            </a>
          ))}

          <button
            type="button"
            onClick={onOpenAdmin}
            className="footer-admin-btn"
          >
            {isAdmin ? (
              <>
                <PenSquare className="glyph-xs glyph-gold" aria-hidden="true" />
                <span className="glyph-gold">Open Editor</span>
              </>
            ) : (
              <>
                <Lock className="glyph-xs" aria-hidden="true" />
                <span>Admin</span>
              </>
            )}
          </button>
        </div>
      </div>
    </footer>
  );
};
