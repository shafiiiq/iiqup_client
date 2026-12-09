import { extractFirstName } from '@/features/core/document/email/helper/document.email.helper';

export const buildQuotationEmailFormData = ({ quotation, emails }) => {
  const formData = new FormData();
  formData.append('emails', JSON.stringify(emails));
  formData.append('recipientName', extractFirstName(quotation.company?.attention));
  formData.append('vendorName', extractFirstName(quotation.company?.vendor));
  return formData;
};