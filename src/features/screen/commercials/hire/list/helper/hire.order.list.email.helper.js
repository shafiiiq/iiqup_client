import { extractFirstName } from '@/features/core/document/email/helper/document.email.helper';

export const buildHireOrderEmailFormData = ({ hireOrder, emails, pdfBlob }) => {
  const formData = new FormData();
  formData.append('pdf', pdfBlob, `HO-${hireOrder.hireOrderRef}-${hireOrder.company?.vendor}.pdf`);
  formData.append('emails', JSON.stringify(emails));
  formData.append('recipientName', extractFirstName(hireOrder.company?.attention));
  formData.append('vendorName', extractFirstName(hireOrder.company?.vendor));
  formData.append('hireOrderRef', hireOrder.hireOrderRef);
  return formData;
};