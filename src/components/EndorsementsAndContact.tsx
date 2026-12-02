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
} from 'lucide-react';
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
      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#D6CEBE] bg-[#F3EFE6]">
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
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#090D16] font-mono-tabular text-xs font-semibold text-[#C8A25A]">
            {item.initials}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="group relative mx-auto w-44 shrink-0 overflow-hidden rounded-lg border border-[#D6CEBE] bg-[#090D16] sm:w-52 md:mx-0 md:w-full">
      <div className="aspect-[4/5] w-full overflow-hidden">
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
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#090D16] p-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#C8A25A]/45 bg-[#090D16]/70 font-serif-display text-2xl font-semibold text-[#C8A25A]">
              {item.initials}
            </div>
            <p className="mt-3 font-serif-display text-lg font-semibold text-[#F8F6F0]">
              {item.name}
            </p>
            <p className="mt-0.5 text-[11px] text-[#94A3B8]">{item.role}</p>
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
            className="hidden"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded border border-white/25 bg-[#090D16]/85 px-2.5 py-1 text-[10px] font-semibold text-[#F8F6F0] backdrop-blur-xs transition-opacity hover:border-[#C8A25A]"
          >
            <Camera className="h-3 w-3 text-[#C8A25A]" aria-hidden="true" />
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

      setDeliveryMode('blogger');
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
      {/* Peer Endorsements with Colleague Portrait Aside Quote Text */}
      <section className="border-b border-[#E4DFD4] bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <motion.div
              initial={{opacity: 0, y: 16}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 'some'}}
              transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
            >
              <div className="flex items-center gap-3">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#9A6B2F] uppercase">
                  {endorsementsSection.eyebrow}
                </p>
                {isAdmin && onEditColleagues && (
                  <button
                    type="button"
                    onClick={onEditColleagues}
                    className="inline-flex items-center gap-1.5 rounded border border-[#C8A25A] bg-[#090D16] px-2.5 py-0.5 text-[11px] font-semibold text-[#C8A25A] transition-colors hover:bg-[#1E293B]"
                  >
                    <PenSquare className="h-3 w-3" aria-hidden="true" />
                    <span>Edit Peers</span>
                  </button>
                )}
              </div>
              <h2 className="mt-3 font-serif-display text-3xl font-semibold tracking-tight text-[#141413] sm:text-4xl">
                {endorsementsSection.heading}
              </h2>
            </motion.div>

            {endorsements.length > 1 && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setActiveQuote((prev) => (prev - 1 + endorsements.length) % endorsements.length)
                  }
                  aria-label="Previous endorsement"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#D6CEBE] bg-[#FBF9F5] text-[#141413] transition-colors hover:border-[#0B1220]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveQuote((prev) => (prev + 1) % endorsements.length)}
                  aria-label="Next endorsement"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#D6CEBE] bg-[#FBF9F5] text-[#141413] transition-colors hover:border-[#0B1220]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Animated Spotlight: Colleague Photo Aside Text */}
          {featured && (
            <div className="mt-10 rounded-lg border border-[#E4DFD4] bg-[#FBF9F5] p-6 sm:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={featured.id}
                  initial={{opacity: 0, y: 10}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: -8}}
                  transition={{duration: 0.3, ease: [0.16, 1, 0.3, 1]}}
                  className="grid grid-cols-1 items-center gap-8 md:grid-cols-12"
                >
                  {/* Colleague Photo Aside Text */}
                  <div className="md:col-span-4 lg:col-span-3">
                    <ColleaguePortrait
                      item={featured}
                      size="large"
                      onUpload={
                        isAdmin ? (file) => handleColleaguePhotoUpload(featured.id, file) : undefined
                      }
                    />
                  </div>

                  {/* Colleague Quote & Attribution */}
                  <blockquote className="md:col-span-8 lg:col-span-9">
                    <p className="text-justify font-serif-display text-2xl leading-[1.45] italic text-[#141413] sm:text-3xl">
                      “{featured.quote}”
                    </p>
                    <footer className="mt-6 border-t border-[#E4DFD4] pt-4">
                      <p className="text-base font-semibold text-[#141413]">{featured.name}</p>
                      <p className="text-xs font-medium text-[#9A6B2F]">{featured.role}</p>
                    </footer>
                  </blockquote>
                </motion.div>
              </AnimatePresence>
            </div>
          )}

          {/* Selectable Peer Switcher Cards with Portrait Thumbnails */}
          {endorsements.length > 0 && (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {endorsements.map((item, idx) => {
                const active = idx === safeQuoteIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveQuote(idx)}
                    className={`flex items-center gap-3.5 rounded-lg border p-4 text-left transition-colors ${
                      active
                        ? 'border-[#090D16] bg-[#090D16] text-[#F8F6F0]'
                        : 'border-[#E4DFD4] bg-white text-[#141413] hover:border-[#C8A25A]'
                    }`}
                  >
                    <ColleaguePortrait item={item} size="thumb" />
                    <div>
                      <p className="text-sm font-semibold">{item.name}</p>
                      <p className={`text-xs ${active ? 'text-[#CBD5E1]' : 'text-[#57534E]'}`}>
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

      {/* Obsidian Correspondence Section */}
      <section
        id="contact"
        className="border-b border-white/10 bg-[#090D16] py-16 text-[#F8F6F0] lg:py-24"
      >
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <motion.div
              initial={{opacity: 0, y: 16}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 'some'}}
              transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
              className="lg:col-span-5"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#C8A25A] uppercase">
                  {contact.eyebrow}
                </p>
                {isAdmin && onEditContact && (
                  <button
                    type="button"
                    onClick={onEditContact}
                    className="inline-flex items-center gap-1.5 rounded border border-[#C8A25A]/60 bg-[#C8A25A]/10 px-2.5 py-1 text-[11px] font-semibold text-[#C8A25A] transition-colors hover:bg-[#C8A25A]/20"
                  >
                    <PenSquare className="h-3 w-3" aria-hidden="true" />
                    <span>Edit Contact</span>
                  </button>
                )}
              </div>
              <h2 className="mt-3 font-serif-display text-3xl font-semibold tracking-tight text-[#F8F6F0] sm:text-4xl">
                {contact.heading}
              </h2>
              <p className="mt-4 text-justify text-[15.5px] leading-[1.72] text-[#CBD5E1]">
                {contact.description}
              </p>

              <div className="mt-8 space-y-5 border-t border-white/12 pt-7">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A25A]" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-medium text-[#94A3B8]">Primary Email</p>
                      <a
                        href={`mailto:${contact.primaryEmail}`}
                        className="text-sm font-semibold text-[#F8F6F0] hover:text-[#C8A25A]"
                      >
                        {contact.primaryEmail}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('primaryEmail', contact.primaryEmail)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-[#E2E8F0] hover:border-[#C8A25A]"
                  >
                    {copiedField === 'primaryEmail' ? (
                      <>
                        <Check className="h-3 w-3 text-[#C8A25A]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A25A]" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-medium text-[#94A3B8]">Official Government Email</p>
                      <a
                        href={`mailto:${contact.governmentEmail}`}
                        className="text-sm font-semibold text-[#F8F6F0] hover:text-[#C8A25A]"
                      >
                        {contact.governmentEmail}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('govEmail', contact.governmentEmail)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-[#E2E8F0] hover:border-[#C8A25A]"
                  >
                    {copiedField === 'govEmail' ? (
                      <>
                        <Check className="h-3 w-3 text-[#C8A25A]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A25A]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-[#94A3B8]">Phone</p>
                    <a
                      href={contact.phoneHref || `tel:${contact.phone.replace(/[^+\d]/g, '')}`}
                      className="font-mono-tabular text-sm font-semibold text-[#F8F6F0] hover:text-[#C8A25A]"
                    >
                      {contact.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A25A]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-[#94A3B8]">Location</p>
                    <p className="text-sm font-semibold text-[#F8F6F0]">{contact.address}</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{opacity: 0, y: 16}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 'some'}}
              transition={{duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1]}}
              className="lg:col-span-7"
            >
              <div className="rounded-lg border border-[#E4DFD4] bg-white p-6 text-[#141413] sm:p-8">
                {submitted ? (
                  <div className="py-6">
                    <p className="text-xs font-semibold tracking-[0.14em] text-[#9A6B2F] uppercase">
                      {deliveryMode === 'blogger' ? 'Message Sent' : 'Message Ready'}
                    </p>
                    <h3 className="mt-2 font-serif-display text-2xl font-semibold text-[#141413]">
                      Thank you, {name}.
                    </h3>
                    <p className="mt-3 text-justify text-sm leading-[1.7] text-[#57534E]">
                      {deliveryMode === 'blogger' ? (
                        <>
                          {deliveryNotice || 'Your message has been sent.'} Your note has been
                          delivered directly via Blogger to the site administrator inbox.
                        </>
                      ) : (
                        <>
                          Your correspondence has been prepared for{' '}
                          <span className="font-semibold text-[#141413]">
                            {contact.primaryEmail}
                          </span>
                          . Dispatch it via your email client below or compose another message.
                        </>
                      )}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      {deliveryMode !== 'blogger' && (
                        <a
                          href={mailtoHref}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#0B1220] px-5 py-2.5 text-sm font-semibold text-[#F8F6F0] hover:bg-[#1E3A5F]"
                        >
                          <Mail className="h-4 w-4" aria-hidden="true" />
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
                        className="inline-flex min-h-[42px] items-center rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2.5 text-sm font-medium text-[#141413] hover:border-[#0B1220]"
                      >
                        Write Another Note
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold text-[#292524]"
                        >
                          Full Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          required
                          className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#141413] placeholder-[#A8A29E] focus:border-[#0B1220] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1220]/15"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold text-[#292524]"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          required
                          className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#141413] placeholder-[#A8A29E] focus:border-[#0B1220] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1220]/15"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-semibold text-[#292524]"
                      >
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                          placeholder="Engineering consultation, article feedback, or collaboration"
                        className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#141413] placeholder-[#A8A29E] focus:border-[#0B1220] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1220]/15"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold text-[#292524]"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Write your message here..."
                        required
                        className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#141413] placeholder-[#A8A29E] focus:border-[#0B1220] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1220]/15"
                      />
                    </div>

                    {errorMsg && (
                      <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                        {errorMsg}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <button
                        type="submit"
                        disabled={sending}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#0B1220] px-5 py-2.5 text-sm font-semibold text-[#F8F6F0] transition-colors hover:bg-[#1E3A5F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 disabled:opacity-60"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>{sending ? 'Sending...' : 'Send Message'}</span>
                      </button>

                      <a
                        href={mailtoHref}
                        className="text-xs font-medium text-[#57534E] underline underline-offset-4 hover:text-[#141413]"
                      >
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
