export const truncateTextByWords = (text, wordLimit) => {
  const wordPattern = /\S+/g;
  let wordCount = 0;
  let match = wordPattern.exec(text);
  while (match) {
    wordCount += 1;
    if (wordCount === wordLimit) {
      const cutIndex = match.index + match[0].length;
      return cutIndex >= text.trimEnd().length
        ? { text, isTruncated: false }
        : { text: `${text.slice(0, cutIndex)}…`, isTruncated: true };
    }
    match = wordPattern.exec(text);
  }
  return { text, isTruncated: false };
};