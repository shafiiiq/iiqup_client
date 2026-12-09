import { GOOGLE_IDENTITY_SCRIPT_URL } from '../constants/document.email.constant';

export const loadGoogleIdentityScript = () =>
  new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve();
      return;
    }

    const existingScript = document.querySelector(`script[src="${GOOGLE_IDENTITY_SCRIPT_URL}"]`);
    const script = existingScript || document.createElement('script');
    script.addEventListener('load', resolve, { once: true });
    script.addEventListener('error', reject, { once: true });

    if (!existingScript) {
      script.src = GOOGLE_IDENTITY_SCRIPT_URL;
      script.async = true;
      document.head.appendChild(script);
    }
  });

export const requestGoogleAuthorizationCode = ({ clientId, scope }) =>
  new Promise((resolve, reject) => {
    const codeClient = window.google.accounts.oauth2.initCodeClient({
      client_id: clientId,
      scope,
      ux_mode: 'popup',
      prompt: 'consent',
      callback: (response) => (response.code ? resolve(response.code) : reject(new Error(response.error))),
      error_callback: (error) => reject(new Error(error.type)),
    });
    codeClient.requestCode();
  });