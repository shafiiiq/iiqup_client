import { extractFirstName } from '@/features/core/document/email/helper/document.email.helper';

export const buildPurchaseOrderEmailFormData = ({ purchaseOrder, emails }) => {
  const formData = new FormData();
  formData.append('emails', JSON.stringify(emails));
  formData.append('recipientName', extractFirstName(purchaseOrder.company?.attention));
  formData.append('vendorName', extractFirstName(purchaseOrder.company?.vendor));
  formData.append('equipment', (purchaseOrder.equipments || []).join(', '));
  return formData;
};