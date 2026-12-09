import { downloadBackchargePdf, sendBackchargeEmail } from '../../report/api/backcharge.report.api';
import { buildBackchargeEmailFormData } from '../helper/backcharge.list.email.helper';

export const sendBackchargeToClient = async ({ backcharge, emails }) => {
  const pdfBlob = await downloadBackchargePdf(backcharge.refNo);
  const result = await sendBackchargeEmail(buildBackchargeEmailFormData({ backcharge, emails, pdfBlob }));
  if (!result.success) throw new Error('Failed to send backcharge email');
};