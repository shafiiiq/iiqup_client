import { MAIL_APP, SEND_MODE } from '../constants/document.email.constant';

const isApplePlatform = () => /mac|iphone|ipad/i.test(navigator.platform || '');

export const buildMailAppOptions = () => [
  { key: MAIL_APP.GMAIL, label: 'Gmail', description: 'Send from your Gmail account' },
  isApplePlatform()
    ? { key: MAIL_APP.APPLE_MAIL, label: 'Mail (iCloud)', description: 'Apple Mail' }
    : { key: MAIL_APP.OUTLOOK, label: 'Outlook', description: 'Microsoft Outlook' },
];

export const buildSendModeOptions = (isMailboxConnected) => [
  ...(isMailboxConnected
    ? []
    : [{ key: SEND_MODE.CONNECT, label: 'Connect Gmail', description: 'Required once to use Draft and Reply' }]),
  { key: SEND_MODE.DIRECT, label: 'Direct Send', description: 'Send immediately with the standard template' },
  ...(isMailboxConnected
    ? [
        { key: SEND_MODE.DRAFT, label: 'Draft', description: 'Open a Gmail draft with the document attached' },
        { key: SEND_MODE.REPLY, label: 'Reply', description: 'Reply to an earlier email with the document attached' },
      ]
    : []),
];

export const buildReplyOptions = (replyCandidates) =>
  replyCandidates.map((candidate) => ({
    key: candidate.id,
    label: candidate.subject || '(no subject)',
    description: `${candidate.from} · ${candidate.date} — ${candidate.snippet}`,
  }));