export interface ContactDispatchResult {
  mode: 'blogger' | 'mailto';
  ok: boolean;
  message: string;
}

export function hasLiveBloggerContactWidget(): boolean {
  if (typeof document === 'undefined') return false;
  return Boolean(
    document.getElementById('ContactForm1_contact-form-name') &&
      document.getElementById('ContactForm1_contact-form-email') &&
      document.getElementById('ContactForm1_contact-form-email-message') &&
      document.getElementById('ContactForm1_contact-form-submit')
  );
}

/**
 * Dispatches contact form submissions through Blogger's native hidden ContactForm1 gadget
 * when running on achaurasiya.com.np, mirroring the original site's delivery pipeline
 * (https://www.blogger.com/contact-form -> blog administrator email).
 */
export function submitViaBloggerContactWidget(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<ContactDispatchResult> {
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

    const formattedMessage = params.subject.trim()
      ? `[Subject: ${params.subject.trim()}]\n\n${params.message.trim()}`
      : params.message.trim();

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
