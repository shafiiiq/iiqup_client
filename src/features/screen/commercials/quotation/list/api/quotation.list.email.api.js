import { emailQuotationPdf } from '../../report/api/quotation.report.api';
import { buildQuotationEmailFormData } from '../helper/quotation.list.email.helper';

export const sendQuotationToSupplier = async ({ quotation, emails }) => {
  const response = await emailQuotationPdf(quotation.quotationRef, buildQuotationEmailFormData({ quotation, emails }));
  if (!response.ok) throw new Error('Failed to send quotation email');
};