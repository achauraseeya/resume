import React, {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Mail,
  MapPin,
  PenSquare,
  Phone,
  Send,
} from './Icons';
import {useSiteContent} from '../context/SiteContentContext';
import {
  hasLiveBloggerContactWidget,
  submitViaBloggerContactWidget,
} from '../services/contactBridge';
import {EndorsementItem} from '../types/siteContent';
import {readOptimizedUploadDataUrl, resolveSiteAssetUrl} from '../utils/assetResolver';

const ColleaguePortrait: React.FC<{
  item: EndorsementItem;
  size?: 'large' | 'thumb';
  onUpload?: (file: File) => void;
}> = ({item, size = 'large', onUpload}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const resolvedSrc = resolveSiteAssetUrl(item.photoUrl);

  useEffect(() => {
    setImgFailed(false);
  }, [item.photoUrl]);

  const showImage = Boolean(resolvedSrc) && !imgFailed;

  if (size === 'thumb') {
    return (
      <div className="colleague-thumb-wrap">
        {showImage ? (
          <img
            src={resolvedSrc}
            alt={item.name}
            width={44}
            height={44}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="colleague-portrait-img"
          />
        ) : (
          <div className="font-mono-tabular colleague-thumb-fallback">
            {item.initials}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="colleague-portrait-card">
      <div className="colleague-portrait-frame">
        {showImage ? (
          <img
            src={resolvedSrc}
            alt={`${item.name} — ${item.role}`}
            width={400}
            height={500}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="colleague-portrait-img"
          />
        ) : (
          <div className="colleague-portrait-fallback">
            <div className="colleague-initials-ring">
              {item.initials}
            </div>
            <p className="colleague-fallback-name">
              {item.name}
            </p>
            <p className="colleague-fallback-role">{item.role}</p>
          </div>
        )}
      </div>

      {onUpload && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setImgFailed(false);
                onUpload(file);
              }
            }}
            hidden
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="colleague-upload-btn"
          >
            <Camera className="glyph-xs glyph-gold" aria-hidden="true" />
            <span>Update Photo</span>
          </button>
        </>
      )}
    </div>
  );
};

interface EndorsementsAndContactProps {
  onEditColleagues?: () => void;
  onEditContact?: () => void;
}

export const EndorsementsAndContact: React.FC<EndorsementsAndContactProps> = ({
  onEditColleagues,
  onEditContact,
}) => {
  const {content, isAdmin, updateContentPreview} = useSiteContent();
  const {endorsementsSection, contact} = content;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [deliveryMode, setDeliveryMode] = useState<'blogger' | 'mailto'>('mailto');
  const [deliveryNotice, setDeliveryNotice] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [activeQuote, setActiveQuote] = useState(0);

  const handleColleaguePhotoUpload = async (colleagueId: string, file: File) => {
    try {
      const photoDataUrl = await readOptimizedUploadDataUrl(file, 720);
      updateContentPreview({
        ...content,
        endorsementsSection: {
          ...endorsementsSection,
          items: endorsementsSection.items.map((item) =>
            item.id === colleagueId ? {...item, photoUrl: photoDataUrl} : item
          ),
        },
      });
    } catch {
      // Ignore invalid file reads
    }
  };

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setCopiedField(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('Please complete your name, email address, and message before sending.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please provide a valid email address.');
      return;
    }

    setErrorMsg('');

    if (hasLiveBloggerContactWidget()) {
      setSending(true);
      const res = await submitViaBloggerContactWidget({
        name,
        email,
        subject,
        message,
      });
      setSending(false);

      if (!res.ok) {
        setErrorMsg(res.message);
        return;
      }

      setDeliveryMode(res.mode);
      setDeliveryNotice(res.message);
      setSubmitted(true);
      return;
    }

    setDeliveryMode('mailto');
    setDeliveryNotice('');
    setSubmitted(true);
  };

  const mailtoHref = `mailto:${contact.primaryEmail}?subject=${encodeURIComponent(
    subject.trim() || `Inquiry from ${name.trim() || 'Website Visitor'}`
  )}&body=${encodeURIComponent(
    `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`
  )}`;

  const endorsements = endorsementsSection.items;
  const safeQuoteIdx = endorsements.length > 0 ? activeQuote % endorsements.length : 0;
  const featured = endorsements[safeQuoteIdx];

  return (
    <>
      {/* Peer Endorsements */}
      <section className="endorsements-section">
        <div className="section-container">
          <div className="endorsements-header">
            <motion.div
              initial={{opacity: 0, y: 16}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 'some'}}
              transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
            >
              <div className="writing-eyebrow-row">
                <p className="section-eyebrow">
                  {endorsementsSection.eyebrow}
                </p>
                {isAdmin && onEditColleagues && (
                  <button
                    type="button"
                    onClick={onEditColleagues}
                    className="admin-edit-pill"
                  >
                    <PenSquare className="glyph-xs" aria-hidden="true" />
                    <span>Edit Peers</span>
                  </button>
                )}
              </div>
              <h2 className="section-heading">
                {endorsementsSection.heading}
              </h2>
            </motion.div>

            {endorsements.length > 1 && (
              <div className="endorsements-controls">
                <button
                  type="button"
                  onClick={() =>
                    setActiveQuote((prev) => (prev - 1 + endorsements.length) % endorsements.length)
                  }
                  aria-label="Previous endorsement"
                  className="endorsement-arrow-btn"
                >
                  <ChevronLeft className="glyph-sm" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveQuote((prev) => (prev + 1) % endorsements.length)}
                  aria-label="Next endorsement"
                  className="endorsement-arrow-btn"
                >
                  <ChevronRight className="glyph-sm" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Animated Spotlight */}
          {featured && (
            <div className="endorsement-spotlight">
              <AnimatePresence mode="wait">
                <motion.div
                  key={featured.id}
                  initial={{opacity: 0, y: 10}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: -8}}
                  transition={{duration: 0.3, ease: [0.16, 1, 0.3, 1]}}
                  className="endorsement-spotlight-grid"
                >
                  <div className="endorsement-photo-col">
                    <ColleaguePortrait
                      item={featured}
                      size="large"
                      onUpload={
                        isAdmin ? (file) => handleColleaguePhotoUpload(featured.id, file) : undefined
                      }
                    />
                  </div>

                  <blockquote className="endorsement-quote-col">
                    <p className="endorsement-quote-text">
                      “{featured.quote}”
                    </p>
                    <footer className="endorsement-attribution">
                      <p className="endorsement-author">{featured.name}</p>
                      <p className="endorsement-author-role">{featured.role}</p>
                    </footer>
                  </blockquote>
                </motion.div>
              </AnimatePresence>
            </div>
          )}

          {/* Selectable Peer Switcher Cards */}
          {endorsements.length > 0 && (
            <div className="endorsement-switcher-grid">
              {endorsements.map((item, idx) => {
                const active = idx === safeQuoteIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveQuote(idx)}
                    className={`endorsement-switch-btn ${active ? 'is-active' : ''}`}
                  >
                    <ColleaguePortrait item={item} size="thumb" />
                    <div>
                      <p className="endorsement-switch-name">{item.name}</p>
                      <p className="endorsement-switch-role">
                        {item.role}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Correspondence Section */}
      <section id="contact" className="contact-section">
        <div className="section-container">
          <div className="contact-grid">
            <motion.div
              initial={{opacity: 0, y: 16}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 'some'}}
              transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
              className="contact-info-col"
            >
              <div className="section-header-bar">
                <p className="section-eyebrow section-eyebrow-dark">
                  {contact.eyebrow}
                </p>
                {isAdmin && onEditContact && (
                  <button
                    type="button"
                    onClick={onEditContact}
                    className="admin-edit-pill admin-edit-pill-dark"
                  >
                    <PenSquare className="glyph-xs" aria-hidden="true" />
                    <span>Edit Contact</span>
                  </button>
                )}
              </div>
              <h2 className="section-heading section-heading-light">
                {contact.heading}
              </h2>
              <p className="contact-desc">
                {contact.description}
              </p>

              <div className="contact-channels">
                <div className="contact-channel-split">
                  <div className="contact-channel-row">
                    <Mail className="glyph-sm glyph-gold" aria-hidden="true" />
                    <div>
                      <p className="contact-channel-label">Primary Email</p>
                      <a
                        href={`mailto:${contact.primaryEmail}`}
                        className="contact-channel-val"
                      >
                        {contact.primaryEmail}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('primaryEmail', contact.primaryEmail)}
                    className="contact-copy-btn"
                  >
                    {copiedField === 'primaryEmail' ? (
                      <>
                        <Check className="glyph-xs glyph-gold" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="glyph-xs" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="contact-channel-split">
                  <div className="contact-channel-row">
                    <Mail className="glyph-sm glyph-gold" aria-hidden="true" />
                    <div>
                      <p className="contact-channel-label">Official Government Email</p>
                      <a
                        href={`mailto:${contact.governmentEmail}`}
                        className="contact-channel-val"
                      >
                        {contact.governmentEmail}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('govEmail', contact.governmentEmail)}
                    className="contact-copy-btn"
                  >
                    {copiedField === 'govEmail' ? (
                      <>
                        <Check className="glyph-xs glyph-gold" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="glyph-xs" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="contact-channel-row">
                  <Phone className="glyph-sm glyph-gold" aria-hidden="true" />
                  <div>
                    <p className="contact-channel-label">Phone</p>
                    <a
                      href={contact.phoneHref || `tel:${contact.phone.replace(/[^+\d]/g, '')}`}
                      className="font-mono-tabular contact-channel-val"
                    >
                      {contact.phone}
                    </a>
                  </div>
                </div>

                <div className="contact-channel-row">
                  <MapPin className="glyph-sm glyph-gold" aria-hidden="true" />
                  <div>
                    <p className="contact-channel-label">Location</p>
                    <p className="contact-channel-val">{contact.address}</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{opacity: 0, y: 16}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 'some'}}
              transition={{duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1]}}
              className="contact-form-col"
            >
              <div className="contact-form-card">
                {submitted ? (
                  <div className="contact-sent-box">
                    <p className="section-eyebrow">
                      {deliveryMode === 'blogger' ? 'Message Sent' : 'Message Ready'}
                    </p>
                    <h3 className="contact-sent-heading">
                      Thank you, {name}.
                    </h3>
                    <p className="contact-sent-copy">
                      {deliveryMode === 'blogger' ? (
                        <>
                          {deliveryNotice || 'Your message has been sent.'} Your note has been
                          delivered directly via Blogger to the site administrator inbox.
                        </>
                      ) : (
                        <>
                          Your correspondence has been prepared for{' '}
                          <span className="writing-domain-strong">
                            {contact.primaryEmail}
                          </span>
                          . Dispatch it via your email client below or compose another message.
                        </>
                      )}
                    </p>
                    <div className="contact-sent-actions">
                      {deliveryMode !== 'blogger' && (
                        <a href={mailtoHref} className="contact-submit-btn">
                          <Mail className="glyph-sm" aria-hidden="true" />
                          <span>Open in Email App</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setDeliveryNotice('');
                          setName('');
                          setEmail('');
                          setSubject('');
                          setMessage('');
                        }}
                        className="btn-paper-outline"
                      >
                        Write Another Note
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="contact-form">
                    <div className="contact-form-row">
                      <div>
                        <label htmlFor="contact-name" className="contact-field-label">
                          Full Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          required
                          className="contact-input"
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-email" className="contact-field-label">
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          required
                          className="contact-input"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-subject" className="contact-field-label">
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Engineering consultation, article feedback, or collaboration"
                        className="contact-input"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="contact-field-label">
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Write your message here..."
                        required
                        className="contact-textarea"
                      />
                    </div>

                    {errorMsg && (
                      <p role="alert" className="contact-error">
                        {errorMsg}
                      </p>
                    )}

                    <div className="contact-submit-row">
                      <button
                        type="submit"
                        disabled={sending}
                        className="contact-submit-btn"
                      >
                        <Send className="glyph-sm" aria-hidden="true" />
                        <span>{sending ? 'Sending...' : 'Send Message'}</span>
                      </button>

                      <a href={mailtoHref} className="contact-direct-link">
                        Or email directly
                      </a>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
};
