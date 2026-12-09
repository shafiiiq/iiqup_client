import { downloadHireOrderPdf, sendHireOrderEmail } from '../../report/api/hire.order.report.api';
import { buildHireOrderEmailFormData } from '../helper/hire.order.list.email.helper';

export const sendHireOrderToSupplier = async ({ hireOrder, emails }) => {
  const pdfBlob = await downloadHireOrderPdf(hireOrder.hireOrderRef);
  const response = await sendHireOrderEmail(buildHireOrderEmailFormData({ hireOrder, emails, pdfBlob }));
  if (!response.ok) throw new Error('Failed to send hire order email');
};