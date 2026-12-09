import { emailPurchaseOrderPdf } from '../../report/api/purchase.order.report.api';
import { buildPurchaseOrderEmailFormData } from '../../../hire/list/helper/purchase.order.list.email.helper';

export const sendPurchaseOrderToSupplier = async ({ purchaseOrder, emails }) => {
  const response = await emailPurchaseOrderPdf(
    purchaseOrder.purchaseorderRef,
    buildPurchaseOrderEmailFormData({ purchaseOrder, emails })
  );
  if (!response.ok) throw new Error('Failed to send purchase order email');
};