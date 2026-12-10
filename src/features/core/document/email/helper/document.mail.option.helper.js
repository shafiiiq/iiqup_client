import { MAIL_APP, SEND_MODE } from '../constants/document.email.constant';

const isApplePlatform = () => /mac|iphone|ipad/i.test(navigator.platform || '');

export const buildMailAppOptions = () => [
  { key: MAIL_APP.GMAIL, label: 'Gmail', description: 'Use your Gmail account', icon: 'IconlyGmail' },
  isApplePlatform()
    ? { key: MAIL_APP.APPLE_MAIL, label: 'Mail (iCloud)', description: 'Use Apple Mail', icon: 'IconlyIcloudMail' }
    : { key: MAIL_APP.OUTLOOK, label: 'Outlook', description: 'Use Microsoft Outlook', icon: 'IconlyOutlook' },
];

export const buildSendModeOptions = (isMailboxConnected) => [
  ...(isMailboxConnected
    ? []
    : [{ key: SEND_MODE.CONNECT, label: 'Connect Gmail', description: 'Required once to use Draft and Reply', icon: 'IconlyGmail' }]),
  { key: SEND_MODE.DIRECT, label: 'Direct Send', description: 'Send immediately with the standard template', icon: 'IconlyDirectSend' },
  ...(isMailboxConnected
    ? [
        { key: SEND_MODE.DRAFT, label: 'Draft', description: 'Open a Gmail draft with the document attached', icon: 'IconlyDraft' },
        { key: SEND_MODE.REPLY, label: 'Reply', description: 'Reply to an earlier email with the document attached', icon: 'IconlyReply' },
      ]
    : []),
];

export const buildReplyOptions = (replyCandidates) =>
  replyCandidates.map((candidate) => ({
    key: candidate.id,
    label: candidate.subject || '(no subject)',
    description: `${candidate.from} · ${candidate.date} — ${candidate.snippet}`,
    icon: 'IconlyReply',
  }));