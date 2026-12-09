export const buildBackchargeEmailFormData = ({ backcharge, emails, pdfBlob }) => {
  const formData = new FormData();
  formData.append('pdf', pdfBlob, `Backcharge-Report-${backcharge.refNo}-${backcharge.equipmentType}.pdf`);
  formData.append('email', emails[0]);
  formData.append('recipientName', backcharge.contactPerson || '');
  formData.append('supplierName', backcharge.supplierName || '');
  formData.append('equipment', backcharge.equipmentType || '');
  formData.append('refNo', backcharge.refNo);
  return formData;
};