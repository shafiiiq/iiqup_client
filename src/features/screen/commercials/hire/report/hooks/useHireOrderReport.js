import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useHeaderTitle } from '@/shared/context/TitleContext';
import useSigningFlow from '@/features/core/messaging/signature/hooks/useSigningFlow';
import useDocumentPdfStatus from '@/features/core/sync/pdf/hooks/useDocumentPdfStatus';
import useDocumentMailFlow from '@/features/core/document/email/hooks/useDocumentMailFlow';
import { sendHireOrderToSupplier } from '../../list/api/hire.order.list.email.api';
import { HIRE_ORDER_MAILBOX_SOURCE_KEY } from '../../list/constants/hire.order.list.constant';
import {
  getHireOrderByRef,
  uploadHireOrder,
  downloadHireOrderPdf,
} from '../api/hire.order.report.api';
import { getFileName } from '../helper/hire.order.report.helper';
import { buildOriginalHireOrderDocument, buildAmendedHireOrderDocument } from '../helper/hire.order.report.document.helper';
import { buildReportParts, parsePartTokens } from '../helper/hire.order.report.parts.helper';
import {
  DEFAULT_HIRE_ORDER_DATA,
  HIRE_ORDER_SIGNATURE_SOURCE_KEY,
  HIRE_ORDER_PDF_SOURCE_KEY,
} from '../constants/hire.order.report.constant';

export const useHireOrderReport = () => {
  const navigate = useNavigate();
  const componentRef = useRef();
  const { refNo, amendment, parts } = useParams();
  const { setHeaderTitle, setHeaderSubtitle } = useHeaderTitle();

  const documentId = refNo ? decodeURIComponent(refNo) : '';
  const signing = useSigningFlow({ sourceKey: HIRE_ORDER_SIGNATURE_SOURCE_KEY, documentId });
  const { isPdfReady } = useDocumentPdfStatus({ sourceKey: HIRE_ORDER_PDF_SOURCE_KEY, documentId });

  const [hireOrderData, setHireOrderData] = useState(DEFAULT_HIRE_ORDER_DATA);
  const [amendmentData, setAmendmentData] = useState(null);
  const [partsDocuments, setPartsDocuments] = useState(null);
  const [amendmentCount, setAmendmentCount] = useState(0);
  const [showDownloadPicker, setShowDownloadPicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [vendorMail, setVendorMail] = useState(null);
  const [showUploadSuccessModal, setShowUploadSuccessModal] = useState(false);
  const [showLoadingModal, setShowLoadingModal] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [isSentForApproval, setIsSentForApproval] = useState(false);
  const [isEmailedToSupplier, setIsEmailedToSupplier] = useState(false);

  const emailFlow = useDocumentMailFlow({
    sourceKey: HIRE_ORDER_MAILBOX_SOURCE_KEY,
    resolveDocumentId: (hireOrder) => hireOrder.hireOrderRef,
    resolveSavedEmails: (hireOrder) => hireOrder.vendorMail || [],
    sendEmail: ({ documentRecord, emails }) => sendHireOrderToSupplier({ hireOrder: documentRecord, emails }),
    onSent: () => setIsEmailedToSupplier(true),
  });

  useEffect(() => {
    setHeaderTitle('Hire Order Document');
    setHeaderSubtitle(refNo || 'Hire Order');
    return () => { setHeaderTitle(null); setHeaderSubtitle(null); };
  }, [refNo, setHeaderTitle, setHeaderSubtitle]);

  useEffect(() => {
    if (refNo) fetchHireOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refNo]);

  useEffect(() => {
    if (!componentRef.current) { setImagesLoaded(true); return; }

    const checkImages = () => {
      const images = componentRef.current.querySelectorAll('img');
      if (!images.length) { setImagesLoaded(true); return; }

      let loadedCount = 0;
      const onLoad = () => { if (++loadedCount === images.length) setImagesLoaded(true); };

      images.forEach((img) => {
        if (img.complete && img.naturalHeight !== 0) onLoad();
        else { img.addEventListener('load', onLoad); img.addEventListener('error', onLoad); }
      });
    };

    const timer = setTimeout(checkImages, 500);
    return () => clearTimeout(timer);
  }, [hireOrderData, signing.signatureSlots]);

  const fetchHireOrder = async () => {
    setLoading(true);
    setError(null);
    setImagesLoaded(false);

    try {
      if (!refNo) throw new Error('No hire order reference number provided');

      const data = await getHireOrderByRef(refNo);

      if (!data.success || !data.data) {
        setError(data.message || 'Hire order not found');
        return;
      }

      const order = data.data;

      const builtData = {
        ...buildOriginalHireOrderDocument(order),
        isAmendment: amendment === 'true' || amendment === true,
      };

      setHireOrderData(builtData);
      setVendorMail(order.vendorMail || null);
      setIsSentForApproval(order.workflowStatus !== 'hire_order_created');
      setIsEmailedToSupplier(Boolean(order.supplierEmailedAt));

      const loadedAmendmentCount = order.isAmendmented ? order.amendments?.length || 0 : 0;
      setAmendmentCount(loadedAmendmentCount);
      setPartsDocuments(parts ? buildReportParts(order, parsePartTokens(parts, loadedAmendmentCount)) : null);
      setAmendmentData(
        loadedAmendmentCount > 0 ? buildAmendedHireOrderDocument(order, builtData, loadedAmendmentCount) : null
      );

      await signing.loadSignatures();
    } catch (err) {
      console.error('[HireOrderReport] fetchHireOrder error:', err);
      setError(`Failed to load hire order: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const guardImagesLoaded = () => {
    if (!imagesLoaded) { alert('Please wait for all images to load before generating PDF'); return false; }
    return true;
  };

  const withControlsHidden = async (action) => {
    const controls = document.querySelector('.shared.controls.bar');
    if (controls) controls.style.visibility = 'hidden';
    try {
      await action();
    } finally {
      if (controls) controls.style.visibility = 'visible';
    }
  };

  const sendToApprove = async () => {
    if (!guardImagesLoaded()) return;

    await withControlsHidden(async () => {
      try {
        const uploadResponse = await uploadHireOrder({
          fileName: `${getFileName(hireOrderData)}.pdf`,
          uploadedBy: 'WORKSHOP_MANAGER',
          hireOrderRef: documentId,
          description: 'Hire order document generated from system',
          isAmendment: amendmentCount > 0,
        });

        const uploadResult = await uploadResponse.json();
        if (!uploadResponse.ok || !uploadResult.success) {
          throw new Error(uploadResult.message || 'Upload failed');
        }

        setShowUploadSuccessModal(true);
        setIsSentForApproval(true);
      } catch (err) {
        console.error('[HireOrderReport] sendToApprove error:', err);
        alert(`Upload failed: ${err.message}`);
      }
    });
  };

  const handleDownloadClick = () => {
    if (amendmentCount > 0) setShowDownloadPicker(true);
    else handleDownloadPdf();
  };

  const handleDownloadPdf = async (selectedTokens) => {
    const tokens = Array.isArray(selectedTokens) ? selectedTokens : [];
    const partsParam = tokens.length ? tokens.join(',') : null;
    const fileNameSuffix = tokens.length
      ? `-${tokens.map((token) => (token === 'original' ? 'Original' : `Rev${token}`)).join('-')}`
      : '';

    setShowDownloadPicker(false);
    if (!guardImagesLoaded()) return;

    setShowLoadingModal(true);
    setLoadingMessage('Generating PDF...');

    try {
      const fileName = `${getFileName(hireOrderData)}${fileNameSuffix}.pdf`;

      const blob = await downloadHireOrderPdf(documentId, partsParam);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error('[HireOrderReport] handleDownloadPdf error:', err);
      alert('Error generating PDF. Please try again.');
    } finally {
      setShowLoadingModal(false);
    }
  };

  const handleSendToSupplierClick = () => {
    emailFlow.openMailFlow({
      hireOrderRef: documentId,
      vendorMail: vendorMail || [],
      company: { vendor: hireOrderData.vendor, attention: hireOrderData.attention },
    });
  };

  const handleEditClick = () => {
    const encodedRef = encodeURIComponent(hireOrderData.hireOrderRef);
    navigate(amendmentData
      ? `/order/hire/form/amendment/edit/${encodedRef}`
      : `/order/hire/form/edit/${encodedRef}`
    );
  };

  return {
    componentRef,
    refNo,
    isPdfReady,
    hireOrderData,
    amendmentData,
    partsDocuments,
    amendmentCount,
    showDownloadPicker,
    setShowDownloadPicker,
    loading,
    error,
    signing,
    signatureSlots: signing.signatureSlots,
    isSigningDoc: signing.isSigning,
    isActivationAvailable: signing.isActivationAvailable,
    canRequestFamilyAccess: signing.canRequestFamilyAccess,
    openActivationModal: signing.openActivationModal,
    requestFamilyAccess: signing.requestFamilyAccess,
    handleSignButtonClick: signing.handleSignButtonClick,
    emailFlow,
    showUploadSuccessModal,
    showLoadingModal,
    loadingMessage,
    isSentForApproval,
    isEmailedToSupplier,
    fetchHireOrder,
    sendToApprove,
    handleDownloadPdf,
    handleDownloadClick,
    handleSendToSupplierClick,
    handleEditClick,
    handleCloseUploadSuccessModal: () => setShowUploadSuccessModal(false),
  };
};

export default useHireOrderReport;