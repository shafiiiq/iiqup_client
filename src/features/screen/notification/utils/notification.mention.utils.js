const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const extractMentionedCodes = (text, mentions) =>
  mentions
    .filter((mention) => new RegExp(`(^|\\s)@${escapeRegex(mention.name)}(?=$|[\\s.,!?;:])`).test(text))
    .map((mention) => mention.uniqueCode);

export const replaceTrailingMention = (text, name) => text.replace(/@[^\s@]*$/, `@${name} `);

export const extractMentionedNames = (text, mentions) =>
  mentions
    .filter((mention) => new RegExp(`(^|\\s)@${escapeRegex(mention.name)}(?=$|[\\s.,!?;:])`).test(text))
    .map((mention) => mention.name);

export const splitTextByMentions = (text, names) => {
  const sortedNames = names.filter(Boolean).sort((first, second) => second.length - first.length);
  if (sortedNames.length === 0) return [{ text, isMention: false }];
  const pattern = new RegExp(`(^|\\s)(@(?:${sortedNames.map(escapeRegex).join('|')}))(?=$|[\\s.,!?;:])`, 'g');
  const segments = [];
  let cursor = 0;
  let match = pattern.exec(text);
  while (match) {
    const mentionStart = match.index + match[1].length;
    if (mentionStart > cursor) segments.push({ text: text.slice(cursor, mentionStart), isMention: false });
    segments.push({ text: match[2], isMention: true });
    cursor = mentionStart + match[2].length;
    match = pattern.exec(text);
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), isMention: false });
  return segments;
};