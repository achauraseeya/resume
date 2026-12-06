export interface ContactDispatchResult {
  mode: 'blogger' | 'mailto';
  ok: boolean;
  message: string;
}

interface BloggerContactConfig {
  blogId: string;
  contactFormToken: string;
  submitUrl: string;
}

function isCustomBloggerDomain(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return host === 'achaurasiya.com.np' || host.endsWith('.achaurasiya.com.np');
}

function isWorkspaceServerHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return host === 'localhost' || host === '127.0.0.1' || host.endsWith('.run.app');
}

function hasNativeDomInputs(): boolean {
  if (typeof document === 'undefined') return false;
  return Boolean(
    document.getElementById('ContactForm1_contact-form-name') &&
      document.getElementById('ContactForm1_contact-form-email') &&
      document.getElementById('ContactForm1_contact-form-email-message') &&
      document.getElementById('ContactForm1_contact-form-submit')
  );
}

function extractConfigFromText(text: string): BloggerContactConfig | null {
  const tokenMatch = text.match(/['"]contactFormToken['"]\s*:\s*['"]([^'"]+)['"]/);
  const blogIdMatch = text.match(/['"]blogId['"]\s*:\s*['"](\d+)['"]/);
  const submitUrlMatch = text.match(/['"]submitUrl['"]\s*:\s*['"]([^'"]+)['"]/);

  const contactFormToken = tokenMatch?.[1]?.trim();
  const blogId = blogIdMatch?.[1]?.trim();
  const submitUrl =
    submitUrlMatch?.[1]?.trim() || 'https://www.blogger.com/contact-form';

  if (!contactFormToken || !blogId) return null;
  return {blogId, contactFormToken, submitUrl};
}

function extractConfigFromPageDom(): BloggerContactConfig | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;

  // 1) Inspect Blogger's global _WidgetManager registry if available
  try {
    const win = window as unknown as {
      _WidgetManager?: {
        _GetWidget?: (id: string) => {G?: {L?: {data?: Partial<BloggerContactConfig>}}};
        sa?: Record<string, {G?: {L?: {data?: Partial<BloggerContactConfig>}}; C?: Partial<BloggerContactConfig>}>;
      };
    };
    const wm = win._WidgetManager;
    if (wm) {
      const widget =
        (typeof wm._GetWidget === 'function' ? wm._GetWidget('ContactForm1') : undefined) ||
        wm.sa?.ContactForm1;
      const data =
        widget?.G?.L?.data ||
        (widget as {C?: Partial<BloggerContactConfig>} | undefined)?.C;
      if (data?.contactFormToken && data?.blogId) {
        return {
          blogId: String(data.blogId),
          contactFormToken: String(data.contactFormToken),
          submitUrl: String(data.submitUrl || 'https://www.blogger.com/contact-form'),
        };
      }
    }
  } catch {
    // Fallback to inline script scanning
  }

  // 2) Inspect inline Blogger <script> blocks in the current document
  const scripts = Array.from(document.querySelectorAll('script'));
  for (const script of scripts) {
    const content = script.textContent || '';
    if (content.includes('contactFormToken')) {
      const extracted = extractConfigFromText(content);
      if (extracted) return extracted;
    }
  }

  return null;
}

async function resolveLiveBloggerContactConfig(): Promise<BloggerContactConfig | null> {
  const fromDom = extractConfigFromPageDom();
  if (fromDom) return fromDom;

  if (isCustomBloggerDomain()) {
    try {
      const res = await fetch('/', {cache: 'no-store'});
      if (res.ok) {
        const html = await res.text();
        return extractConfigFromText(html);
      }
    } catch {
      return null;
    }
  }

  return null;
}

export function hasLiveBloggerContactWidget(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    hasNativeDomInputs() ||
    isCustomBloggerDomain() ||
    isWorkspaceServerHost() ||
    extractConfigFromPageDom() !== null
  );
}

/**
 * Dispatches contact form submissions through Blogger's native ContactForm1 gadget
 * or Blogger's official ContactForm endpoint (https://www.blogger.com/contact-form -> blog administrator email).
 */
export async function submitViaBloggerContactWidget(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<ContactDispatchResult> {
  const formattedMessage = params.subject.trim()
    ? `[Subject: ${params.subject.trim()}]\n\n${params.message.trim()}`
    : params.message.trim();

  // 1) Use native hidden ContactForm1 DOM inputs when rendered by Blogger
  if (hasNativeDomInputs()) {
    return new Promise((resolve) => {
      const nameInput = document.getElementById(
        'ContactForm1_contact-form-name'
      ) as HTMLInputElement | null;
      const emailInput = document.getElementById(
        'ContactForm1_contact-form-email'
      ) as HTMLInputElement | null;
      const msgInput = document.getElementById(
        'ContactForm1_contact-form-email-message'
      ) as HTMLTextAreaElement | null;
      const submitBtn = document.getElementById(
        'ContactForm1_contact-form-submit'
      ) as HTMLInputElement | HTMLButtonElement | null;
      const errEl = document.getElementById('ContactForm1_contact-form-error-message');
      const okEl = document.getElementById('ContactForm1_contact-form-success-message');

      if (!nameInput || !emailInput || !msgInput || !submitBtn) {
        resolve({
          mode: 'mailto',
          ok: true,
          message: 'Email client draft prepared.',
        });
        return;
      }

      nameInput.value = params.name.trim();
      emailInput.value = params.email.trim();
      msgInput.value = formattedMessage;

      for (const el of [nameInput, emailInput, msgInput]) {
        el.dispatchEvent(new Event('input', {bubbles: true}));
        el.dispatchEvent(new Event('change', {bubbles: true}));
      }

      if (errEl) errEl.textContent = '';
      if (okEl) okEl.textContent = '';

      let settled = false;
      let observer: MutationObserver | null = null;
      let pollTimer = 0;
      let timeoutTimer = 0;

      const finish = (result: ContactDispatchResult) => {
        if (settled) return;
        settled = true;
        observer?.disconnect();
        if (pollTimer) window.clearInterval(pollTimer);
        if (timeoutTimer) window.clearTimeout(timeoutTimer);
        resolve(result);
      };

      const inspectStatus = () => {
        const okText = okEl?.textContent?.trim() || '';
        if (okText) {
          finish({
            mode: 'blogger',
            ok: true,
            message: okText,
          });
          return;
        }

        const errText = errEl?.textContent?.trim() || '';
        if (errText && !/^sending\b/i.test(errText)) {
          finish({
            mode: 'blogger',
            ok: false,
            message: errText,
          });
        }
      };

      observer = new MutationObserver(inspectStatus);
      if (okEl) {
        observer.observe(okEl, {childList: true, subtree: true, characterData: true});
      }
      if (errEl) {
        observer.observe(errEl, {childList: true, subtree: true, characterData: true});
      }

      pollTimer = window.setInterval(inspectStatus, 150);
      timeoutTimer = window.setTimeout(() => {
        finish({
          mode: 'blogger',
          ok: false,
          message:
            'Blogger contact verification timed out. You can still send directly using your email app below.',
        });
      }, 10000);

      submitBtn.click();
    });
  }

  // 2) Submit directly to Blogger's ContactForm endpoint using the live page CSRF token
  const liveConfig = await resolveLiveBloggerContactConfig();
  if (liveConfig) {
    try {
      const payload = new URLSearchParams({
        name: params.name.trim(),
        email: params.email.trim(),
        message: formattedMessage,
        blogID: liveConfig.blogId,
        token: liveConfig.contactFormToken,
      });

      await fetch(liveConfig.submitUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        },
        body: payload.toString(),
      });

      return {
        mode: 'blogger',
        ok: true,
        message: 'Your message has been sent.',
      };
    } catch {
      return {
        mode: 'blogger',
        ok: false,
        message: 'Could not deliver message via Blogger right now. Please try again.',
      };
    }
  }

  // 3) Workspace / preview server proxy to Blogger's ContactForm endpoint
  if (isWorkspaceServerHost()) {
    try {
      const res = await fetch('/api/blogger-contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name: params.name.trim(),
          email: params.email.trim(),
          message: formattedMessage,
        }),
      });
      const data = (await res.json()) as {ok?: boolean; message?: string};
      if (res.ok && data.ok) {
        return {
          mode: 'blogger',
          ok: true,
          message: data.message || 'Your message has been sent.',
        };
      }
      return {
        mode: 'blogger',
        ok: false,
        message: data.message || 'Message could not be sent via Blogger.',
      };
    } catch {
      return {
        mode: 'blogger',
        ok: false,
        message: 'Unable to reach Blogger contact service.',
      };
    }
  }

  return {
    mode: 'mailto',
    ok: true,
    message: 'Email client draft prepared.',
  };
}
