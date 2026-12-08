import { parseDistributionValues, replaceFieldValues } from './notification.distribution.fields';

const readNumber = (value) => {
  const trimmedValue = (value ?? '').trim();
  if (!trimmedValue) return null;
  const parsedValue = Number(trimmedValue);
  return Number.isFinite(parsedValue) ? parsedValue : null;
};

export const applyIncrementAutoFill = (previousText, nextText, fields) => {
  const previousValues = parseDistributionValues(previousText, fields);
  const nextValues = parseDistributionValues(nextText, fields);
  const filledValues = {};

  fields.forEach((field) => {
    if (!field.autoFill) return;
    const { sourceField, increment } = field.autoFill;
    if (previousValues[sourceField] === nextValues[sourceField]) return;
    const previousSource = readNumber(previousValues[sourceField]);
    const nextSource = readNumber(nextValues[sourceField]);
    const currentTarget = (nextValues[field.key] ?? '').trim();
    const previousAutoFilledTarget = previousSource === null ? '' : String(previousSource + increment);
    if (currentTarget !== '' && currentTarget !== previousAutoFilledTarget) return;
    filledValues[field.key] = nextSource === null ? '' : String(nextSource + increment);
  });

  if (Object.keys(filledValues).length === 0) return nextText;
  return replaceFieldValues(nextText, fields, filledValues);
};