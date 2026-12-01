import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useHeaderTitle } from '@/shared/context/TitleContext';
import { useQuotationHeaderMerge } from './useQuotationHeaderMerge';
import { resetHeaderSpans } from '../helper/quotation.header.merge.helper';
import { useDocumentDraft } from '@/features/core/document/draft/hooks/useDocumentDraft';
import { stripHtml } from '@/shared/components/widgets/input/richText';
import {
  fetchLatestQuotationRef,
  getQuotationByRef,
  fetchCompanyDetails,
  fetchItemDescriptions,
  createOrUpdateQuotation,
  submitQuotationForApproval,
} from '../api/quotation.form.api';
import {
  buildDefaultItem,
  buildCustomField,
  generateQuotationRef,
  decodeSequenceNumber,
  formatDate,
  filterEditableTerms,
  itemHasContent,
  getAutoCalculateTotal,
  calculateSubtotal,
  filterCompaniesByField,
  getModeLabel,
  getStatusTitle,
  isTermHeading,
  generateTermKey,
  compressImageDataUrl,
  derivePeriodsFromColumns,
  applyPeriodsToNoticeText,
} from '../helper/quotation.form.helper';
import {
  DEFAULT_COLUMNS,
  DEFAULT_QUOTATION_DATA,
  DEFAULT_PAYMENT_TERMS,
  DEFAULT_NOTICE_TEXT,
  DEFAULT_PRICE_STATEMENT_TEXT,
  DEFAULT_CONTACT_TEXT,
  MIN_EDITABLE_COLUMNS,
  SIGNATORY_MAP,
  TERM_TEMPLATES,
} from '../constants/quotation.form.constant';

export const useQuotationForm = ({ edit, amendment, amendmentUpdate, editAmendment, duplicate }) => {
  const navigate = useNavigate();
  const { quotationRef, complaintId } = useParams();
  const { setHeaderTitle, setHeaderSubtitle } = useHeaderTitle();
  const companyRef = useRef();
  const attnRef = useRef();
  const discountPopupRef = useRef();

  const isEditMode = !!(edit && quotationRef);
  const isAmendmentEditMode = !!(amendment && amendmentUpdate && quotationRef);
  const isAmendmentMode = !!(amendment && quotationRef);
  const isEditAmendmentMode = !!(editAmendment && quotationRef);
  const isDuplicateMode = !!(duplicate && quotationRef);
  const isDraftMode = !isEditMode && !isAmendmentMode;

  const [quotationData, setQuotationData] = useState(DEFAULT_QUOTATION_DATA);
  const [columns, setColumns] = useState(DEFAULT_COLUMNS);
  const [paymentTerms, setPaymentTerms] = useState(DEFAULT_PAYMENT_TERMS);
  const [termKeys, setTermKeys] = useState(() => DEFAULT_PAYMENT_TERMS.map(() => generateTermKey()));
  const [termTemplate, setTermTemplate] = useState('WITH_OPERATOR');
  const [customFields, setCustomFields] = useState([]);
  const [quotationCounter, setQuotationCounter] = useState(1);
  const [ceoMode, setCeoMode] = useState('CEO');
  const [companyDropdown, setCompanyDropdown] = useState(false);
  const [attnDropdown, setAttnDropdown] = useState(false);
  const [showDiscount, setShowDiscount] = useState(false);
  const [showDiscountPopup, setShowDiscountPopup] = useState(false);
  const [discountInput, setDiscountInput] = useState('');
  const [showAddButton, setShowAddButton] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [descriptionSuggestions, setDescriptionSuggestions] = useState([]);
  const [isDescriptionSearchLoading, setIsDescriptionSearchLoading] = useState(false);
  const [isDescriptionLoadingMore, setIsDescriptionLoadingMore] = useState(false);
  const [descriptionHasMore, setDescriptionHasMore] = useState(false);
  const descriptionSearchTermRef = useRef('');
  const [descDropdownIndex, setDescDropdownIndex] = useState(null);
  const descriptionSearchTimerRef = useRef(null);
  const descriptionSearchRequestRef = useRef(0);
  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [showDiscountInTotal, setShowDiscountInTotal] = useState(true);
  const [showTotalRow, setShowTotalRow] = useState(true);
  const [manualTotal, setManualTotal] = useState(null);
  const [amendmentNumber, setAmendmentNumber] = useState(0);
  const [showImport, setShowImport] = useState(false);

  const historyPast = useRef([]);
  const historyFuture = useRef([]);
  const historyPresent = useRef(null);
  const suppressHistoryRef = useRef(true);
  const historyDebounceRef = useRef(null);
  const [historyTick, setHistoryTick] = useState(0);

  const autoCalculateTotal = getAutoCalculateTotal(columns);
  const headerMerge = useQuotationHeaderMerge({ columns, setColumns });

  const captureFormSnapshot = () => ({
    quotationData,
    columns,
    paymentTerms,
    termKeys,
    customFields,
    showTotalRow,
    manualTotal,
    showDiscountInTotal,
    termTemplate,
    ceoMode,
  });

  const applyFormSnapshot = (snap) => {
    suppressHistoryRef.current = true;
    setQuotationData(snap.quotationData);
    setColumns(snap.columns);
    setPaymentTerms(snap.paymentTerms);
    setTermKeys(snap.termKeys);
    setCustomFields(snap.customFields);
    setShowTotalRow(snap.showTotalRow);
    setManualTotal(snap.manualTotal);
    setShowDiscountInTotal(snap.showDiscountInTotal);
    setTermTemplate(snap.termTemplate);
    setCeoMode(snap.ceoMode);
  };

  useEffect(() => {
    if (suppressHistoryRef.current) {
      suppressHistoryRef.current = false;
      historyPresent.current = captureFormSnapshot();
      return;
    }
    clearTimeout(historyDebounceRef.current);
    historyDebounceRef.current = setTimeout(() => {
      if (historyPresent.current) historyPast.current.push(historyPresent.current);
      historyPresent.current = captureFormSnapshot();
      historyFuture.current = [];
      setHistoryTick((t) => t + 1);
    }, 400);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quotationData, columns, paymentTerms, termKeys, customFields, showTotalRow, manualTotal, showDiscountInTotal, termTemplate, ceoMode]);

  const undo = () => {
    clearTimeout(historyDebounceRef.current);
    if (!historyPast.current.length) return;
    const prev = historyPast.current.pop();
    historyFuture.current.push(historyPresent.current);
    applyFormSnapshot(prev);
    historyPresent.current = prev;
    setHistoryTick((t) => t + 1);
  };

  const redo = () => {
    clearTimeout(historyDebounceRef.current);
    if (!historyFuture.current.length) return;
    const next = historyFuture.current.pop();
    historyPast.current.push(historyPresent.current);
    applyFormSnapshot(next);
    historyPresent.current = next;
    setHistoryTick((t) => t + 1);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      const isMeta = e.ctrlKey || e.metaKey;
      if (!isMeta) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      else if ((key === 'z' && e.shiftKey) || key === 'y') { e.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canUndo = historyPast.current.length > 0;
  const canRedo = historyFuture.current.length > 0;

  const draftSnapshot = useMemo(captureFormSnapshot, [
    quotationData,
    columns,
    paymentTerms,
    termKeys,
    customFields,
    showTotalRow,
    manualTotal,
    showDiscountInTotal,
    termTemplate,
    ceoMode,
  ]);
  const draft = useDocumentDraft({ basePath: '/quotation/draft', isActive: isDraftMode, snapshot: draftSnapshot });

  useEffect(() => {
    const periods = derivePeriodsFromColumns(columns);
    setQuotationData((prev) => {
      const updatedNotice = applyPeriodsToNoticeText(prev.noticeText, periods);
      if (updatedNotice === prev.noticeText) return prev;
      return { ...prev, noticeText: updatedNotice };
    });
  }, [columns]);

  const subtotal = calculateSubtotal(quotationData.items);
  const totalAmount = subtotal - (quotationData.discount || 0);

  const autoTotal = showDiscountInTotal ? totalAmount : subtotal;
  const parsedManualTotal =
    manualTotal !== null && manualTotal !== '' && !Number.isNaN(parseFloat(manualTotal)) ? parseFloat(manualTotal) : null;
  const finalTotal = parsedManualTotal ?? autoTotal;

  useEffect(() => {
    if (saveStatus) {
      const title = getStatusTitle(saveStatus);
      setHeaderTitle(title);
      setHeaderSubtitle(saveStatus);
    } else {
      const modeLabel = getModeLabel(isAmendmentMode, isEditMode);
      setHeaderTitle(`${modeLabel} Quotation`);
      setHeaderSubtitle(`Quotation Number: ${quotationCounter}`);
    }

    return () => { setHeaderTitle(null); setHeaderSubtitle(null); };
  }, [quotationCounter, saveStatus, quotationData.quotationRef, isAmendmentMode, isEditMode, setHeaderTitle, setHeaderSubtitle]);

  useEffect(() => {
    if (isAmendmentMode && quotationRef) fetchHireOrderForAmendmentEdit();
    else if (isEditMode && quotationRef) fetchHireOrderForEdit();
    else initializeNewQuotation();

    fetchCompanies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quotationRef, isEditMode, isAmendmentMode, isDuplicateMode]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (companyRef.current && !companyRef.current.contains(event.target)) setCompanyDropdown(false);
      if (attnRef.current && !attnRef.current.contains(event.target)) setAttnDropdown(false);
      if (!event.target.closest?.('.description-cell')) setDescDropdownIndex(null);
      if (discountPopupRef.current && !discountPopupRef.current.contains(event.target)) setShowDiscountPopup(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initializeNewQuotation = async () => {
    try {
      const reservation = await draft.reserve();
      setQuotationCounter(reservation.counter);
      if (reservation.payload) {
        applyFormSnapshot(reservation.payload);
        return;
      }
      setQuotationData((prev) => ({ ...prev, quotationRef: reservation.reference }));
      if (isDuplicateMode) await loadSourceQuotation(quotationRef, true);
    } catch (error) {
      console.error('[Quotation] initializeNewQuotation error:', error);
      await fetchLatestHireOrderNumber();
      if (isDuplicateMode) await loadSourceQuotation(quotationRef, true);
    }
  };

  const fetchLatestHireOrderNumber = async () => {
    try {
      const data = await fetchLatestQuotationRef();
      const latestRef = data.data?.latestRef;
      const sequencePart = latestRef && latestRef !== 'No Quotation found' ? latestRef.split('-').pop() : null;
      const latestNo = sequencePart ? decodeSequenceNumber(sequencePart) + 1 : 1;
      setQuotationCounter(latestNo);
      setQuotationData((prev) => ({ ...prev, quotationRef: generateQuotationRef(latestNo) }));
    } catch (error) {
      console.error('[Quotation] fetchLatestHireOrderNumber error:', error);
      setQuotationData((prev) => ({ ...prev, quotationRef: generateQuotationRef(1) }));
    }
  };

  const fetchHireOrderForEdit = async () => {
    setIsLoading(true);
    try {
      const data = await getQuotationByRef(quotationRef);

      if (!data.success || !data.data) return;
      const ho = data.data;

      const loadedColumns = ho.columns?.length ? ho.columns : DEFAULT_COLUMNS;

      suppressHistoryRef.current = true;
      setQuotationCounter(ho.quotationCounter || 1);
      setColumns(loadedColumns);
      setQuotationData({
        vendor: ho.company?.vendor || '',
        date: ho.date || new Date().toLocaleDateString('en-GB'),
        quotationRef: ho.quotationRef || '',
        complaintId: ho.complaintId || '',
        attention: ho.company?.attention || '',
        designation: ho.company?.designation || '',
        location: ho.location || '',
        requestText: ho.requestText || '',
        items: ho.items?.length ? ho.items : [buildDefaultItem(loadedColumns)],
        discount: ho.discount || 0,
        noticeText: ho.noticeText || DEFAULT_NOTICE_TEXT,
        priceStatementText: ho.priceStatementText || DEFAULT_PRICE_STATEMENT_TEXT,
        contactText: ho.contactText || DEFAULT_CONTACT_TEXT,
      });

      setCustomFields(ho.customFields?.length ? ho.customFields : []);

      if (ho.signatures?.authorizedSignatory === 'MOHAMMED SHAHEEN') setCeoMode('MANAGING DIRECTOR');
      if (ho.termsAndConditions?.length) {
        const loadedTerms = filterEditableTerms(ho.termsAndConditions);
        setPaymentTerms(loadedTerms);
        setTermKeys(loadedTerms.map(() => generateTermKey()));
      }
      setShowDiscountInTotal(ho.totalDiscountAmount !== undefined);
      setShowTotalRow(ho.showTotalRow ?? true);
      setManualTotal(ho.manualTotal != null ? String(ho.manualTotal) : null);
    } catch (error) {
      console.error('[Quotation] fetchHireOrderForEdit error:', error);
      setSaveStatus('Error loading quotation data');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchHireOrderForAmendmentEdit = async () => {
    setIsLoading(true);
    try {
      const data = await getQuotationByRef(quotationRef);

      if (!data.success || !data.data) return;
      const ho = data.data;
      const latest = ho.amendments?.[ho.amendments.length - 1];
      setAmendmentNumber(isEditAmendmentMode ? (ho.amendments?.length || 0) : (ho.amendments?.length || 0) + 1);

      const loadedColumns = latest?.amendedColumns?.length ? latest.amendedColumns : (ho.columns?.length ? ho.columns : DEFAULT_COLUMNS);

      setQuotationCounter(ho.quotationCounter || 1);
      setColumns(loadedColumns);
      setQuotationData({
        vendor: latest?.amendedCompany?.vendor || ho.company?.vendor || '',
        date: latest?.amendmentDate ? formatDate(latest.amendmentDate) : new Date().toLocaleDateString('en-GB'),
        quotationRef: ho.quotationRef || '',
        complaintId: ho.complaintId || '',
        attention: latest?.amendedCompany?.attention || ho.company?.attention || '',
        designation: latest?.amendedCompany?.designation || ho.company?.designation || '',
        location: latest?.amendedLocation || ho.location || '',
        requestText: latest?.amendedRequestText || ho.requestText || '',
        items: latest?.amendedItems?.length ? latest.amendedItems : (ho.items?.length ? ho.items : [buildDefaultItem(loadedColumns)]),
        discount: latest?.amendedDiscount || 0,
        noticeText: latest?.amendedNoticeText || ho.noticeText || DEFAULT_NOTICE_TEXT,
        priceStatementText: latest?.amendedPriceStatementText || ho.priceStatementText || DEFAULT_PRICE_STATEMENT_TEXT,
        contactText: latest?.amendedContactText || ho.contactText || DEFAULT_CONTACT_TEXT,
      });

      setCustomFields(
        latest?.amendedCustomFields?.length
          ? latest.amendedCustomFields
          : (ho.customFields?.length ? ho.customFields : [])
      );

      suppressHistoryRef.current = true;
      const amendedSignatoryTitle = latest?.amendedSignatures?.authorizedSignatoryTitle || ho.signatures?.authorizedSignatoryTitle;
      if (amendedSignatoryTitle === 'MANAGING DIRECTOR') setCeoMode('MANAGING DIRECTOR');

      const rawTerms = latest?.amendedTermsAndConditions || ho.termsAndConditions;
      if (rawTerms?.length) {
        const loadedTerms = filterEditableTerms(rawTerms);
        setPaymentTerms(loadedTerms);
        setTermKeys(loadedTerms.map(() => generateTermKey()));
      }

      setShowDiscountInTotal(latest?.amendedTotalAmount !== undefined || ho.totalDiscountAmount !== undefined);
      setShowTotalRow(latest?.amendedShowTotalRow ?? ho.showTotalRow ?? true);
      setManualTotal(latest?.amendedManualTotal != null ? String(latest.amendedManualTotal) : null);
    } catch (error) {
      console.error('[Quotation] fetchHireOrderForAmendmentEdit error:', error);
      setSaveStatus('Error loading quotation data');
    } finally {
      setIsLoading(false);
    }
  };

  const applySourceQuotation = (ho, silent) => {
    const latest = ho.amendments?.length ? ho.amendments[ho.amendments.length - 1] : null;
    const loadedColumns = latest?.amendedColumns?.length ? latest.amendedColumns : (ho.columns?.length ? ho.columns : DEFAULT_COLUMNS);
    const items = latest?.amendedItems?.length ? latest.amendedItems : (ho.items?.length ? ho.items : [buildDefaultItem(loadedColumns)]);
    const rawTerms = latest?.amendedTermsAndConditions?.length ? latest.amendedTermsAndConditions : (ho.termsAndConditions || []);
    const terms = filterEditableTerms(rawTerms);
    const company = latest?.amendedCompany?.vendor ? latest.amendedCompany : ho.company;
    const signatoryTitle = latest?.amendedSignatures?.authorizedSignatoryTitle || ho.signatures?.authorizedSignatoryTitle;
    const manual = latest ? latest.amendedManualTotal : ho.manualTotal;

    if (silent) suppressHistoryRef.current = true;

    setColumns(loadedColumns);
    setQuotationData((prev) => ({
      ...prev,
      vendor: company?.vendor || '',
      attention: company?.attention || '',
      designation: company?.designation || '',
      location: (latest ? latest.amendedLocation : null) ?? ho.location ?? '',
      requestText: latest?.amendedRequestText || ho.requestText || '',
      items: items.map((item, i) => ({ ...item, id: i + 1 })),
      discount: latest ? (latest.amendedDiscount || 0) : (ho.discount || 0),
      noticeText: latest?.amendedNoticeText || ho.noticeText || DEFAULT_NOTICE_TEXT,
      priceStatementText: latest?.amendedPriceStatementText || ho.priceStatementText || DEFAULT_PRICE_STATEMENT_TEXT,
      contactText: latest?.amendedContactText || ho.contactText || DEFAULT_CONTACT_TEXT,
    }));
    setCustomFields(
      latest?.amendedCustomFields?.length ? latest.amendedCustomFields : (ho.customFields || [])
    );
    setCeoMode(signatoryTitle === 'MANAGING DIRECTOR' ? 'MANAGING DIRECTOR' : 'CEO');
    if (terms.length) {
      setPaymentTerms(terms);
      setTermKeys(terms.map(() => generateTermKey()));
    }
    setShowDiscountInTotal(latest ? latest.amendedTotalAmount !== undefined : ho.totalDiscountAmount !== undefined);
    setShowTotalRow((latest ? latest.amendedShowTotalRow : null) ?? ho.showTotalRow ?? true);
    setManualTotal(manual != null ? String(manual) : null);
  };

  const loadSourceQuotation = async (ref, silent) => {
    setIsLoading(true);
    try {
      const data = await getQuotationByRef(ref);
      if (!data.success || !data.data) {
        setSaveStatus('Error loading quotation data');
        return;
      }
      applySourceQuotation(data.data, silent);
    } catch (error) {
      console.error('[Quotation] loadSourceQuotation error:', error);
      setSaveStatus('Error loading quotation data');
    } finally {
      setIsLoading(false);
    }
  };

  const openImport = () => setShowImport(true);
  const closeImport = () => setShowImport(false);
  const importQuotation = async (ref) => {
    setShowImport(false);
    await loadSourceQuotation(ref, false);
  };

  const fetchCompanies = async () => {
    try {
      const data = await fetchCompanyDetails();
      if (data.success) setCompanies(data.data || []);
    } catch (error) {
      console.error('[Quotation] fetchCompanies error:', error);
    }
  };

  const searchItemDescriptionSuggestions = (value) => {
    clearTimeout(descriptionSearchTimerRef.current);
    const term = stripHtml(value || '').trim();
    descriptionSearchRequestRef.current += 1;
    descriptionSearchTermRef.current = term;
    setIsDescriptionLoadingMore(false);
    if (!term) {
      setDescriptionSuggestions([]);
      setDescriptionHasMore(false);
      setIsDescriptionSearchLoading(false);
      return;
    }
    setIsDescriptionSearchLoading(true);
    const requestId = descriptionSearchRequestRef.current;
    descriptionSearchTimerRef.current = setTimeout(async () => {
      try {
        const data = await fetchItemDescriptions(term);
        if (requestId === descriptionSearchRequestRef.current && data.success) {
          setDescriptionSuggestions(data.data || []);
          setDescriptionHasMore(Boolean(data.hasMore));
        }
      } catch (error) {
        console.error('[Quotation] searchItemDescriptionSuggestions error:', error);
      } finally {
        if (requestId === descriptionSearchRequestRef.current) setIsDescriptionSearchLoading(false);
      }
    }, 200);
  };

  const loadMoreDescriptionSuggestions = async () => {
    if (isDescriptionSearchLoading || isDescriptionLoadingMore || !descriptionHasMore) return;
    const requestId = descriptionSearchRequestRef.current;
    setIsDescriptionLoadingMore(true);
    try {
      const data = await fetchItemDescriptions(descriptionSearchTermRef.current, descriptionSuggestions.length);
      if (requestId === descriptionSearchRequestRef.current && data.success) {
        setDescriptionSuggestions((previous) => [...previous, ...(data.data || [])]);
        setDescriptionHasMore(Boolean(data.hasMore));
      }
    } catch (error) {
      console.error('[Quotation] loadMoreDescriptionSuggestions error:', error);
      setDescriptionHasMore(false);
    } finally {
      setIsDescriptionLoadingMore(false);
    }
  };

  const handleDescriptionFocus = (index) => {
    setDescDropdownIndex(index);
    searchItemDescriptionSuggestions(quotationData.items[index]?.description);
  };

  const getFilteredItemDescriptions = () => descriptionSuggestions;

  const handleDescriptionSelect = (index, desc) => {
    setQuotationData((prev) => {
      const items = [...prev.items];
      items[index] = {
        ...items[index],
        description: desc.description,
        ...(desc.image ? { image: desc.image } : {}),
      };
      return { ...prev, items };
    });
    setDescDropdownIndex(null);
  };

  const updateColumnLabel = (colId, label) => {
    setColumns((prev) => prev.map((c) => (c.id === colId && c.type !== 'calculated' ? { ...c, label } : c)));
  };

  const addColumn = (afterColId) => {
    const newId = `col_${Date.now()}`;
    const newCol = { id: newId, label: 'New Column', type: 'text', deletable: true };

    setColumns((prev) => {
      const updated = [...resetHeaderSpans(prev)];
      let insertIndex;
      if (afterColId) {
        insertIndex = updated.findIndex((c) => c.id === afterColId) + 1;
      } else {
        const calcIndex = updated.findIndex((c) => c.type === 'calculated');
        insertIndex = calcIndex === -1 ? updated.length : calcIndex;
      }
      updated.splice(insertIndex, 0, newCol);
      return updated;
    });

    setQuotationData((prev) => ({
      ...prev,
      items: prev.items.map((item) => ({ ...item, [newId]: '' })),
    }));
  };

  const moveColumn = (fromIndex, toIndex) => {
    setColumns((prev) => {
      if (toIndex < 0 || toIndex >= prev.length) return prev;
      const updated = [...resetHeaderSpans(prev)];
      const [moved] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, moved);
      return updated;
    });
  };

  const removeColumn = (colId) => {
    const isCalculated = columns.find((c) => c.id === colId)?.type === 'calculated';
    const editableCount = columns.filter((c) => c.type !== 'calculated').length;

    if (!isCalculated && editableCount <= MIN_EDITABLE_COLUMNS) {
      setSaveStatus(`Please keep at least ${MIN_EDITABLE_COLUMNS} columns between SN and Total Price`);
      setTimeout(() => setSaveStatus(''), 2500);
      return;
    }

    setColumns((prev) => resetHeaderSpans(prev.filter((c) => c.id !== colId)));
    if (isCalculated) return;
    setQuotationData((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        const { [colId]: _removed, ...rest } = item;
        return rest;
      }),
    }));
  };

  const addTotalColumn = () => {
    if (columns.some((c) => c.type === 'calculated')) return;

    setColumns((prev) => [...prev, { id: 'totalPrice', label: 'Total Price(QR)', type: 'calculated', deletable: true }]);
    setQuotationData((prev) => ({
      ...prev,
      items: prev.items.map((item) => ({
        ...item,
        totalPrice: item.totalPrice ?? (autoCalculateTotal ? (item.quantity || 0) * (item.unitPrice || 0) : 0),
      })),
    }));
  };

  const addItemRow = (afterIndex) => {
    setQuotationData((prev) => {
      const items = [...prev.items];
      const insertAt = typeof afterIndex === 'number' ? afterIndex + 1 : items.length;
      items.splice(insertAt, 0, buildDefaultItem(columns, 0));
      return { ...prev, items: items.map((item, i) => ({ ...item, id: i + 1 })) };
    });
  };

  const moveItem = (fromIndex, toIndex) => {
    setQuotationData((prev) => {
      if (toIndex < 0 || toIndex >= prev.items.length) return prev;
      const items = [...prev.items];
      const [moved] = items.splice(fromIndex, 1);
      items.splice(toIndex, 0, moved);
      return { ...prev, items: items.map((item, i) => ({ ...item, id: i + 1 })) };
    });
  };

  const moveItemUp = (index) => moveItem(index, index - 1);
  const moveItemDown = (index) => moveItem(index, index + 1);

  const removeItem = (index) => {
    if (quotationData.items.length <= 1) return;
    const updated = quotationData.items
      .filter((_, i) => i !== index)
      .map((item, i) => ({ ...item, id: i + 1 }));
    setQuotationData((prev) => ({ ...prev, items: updated }));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...quotationData.items];
    const isManualTotalField = field === 'totalPrice' && !autoCalculateTotal;
    const isNumericField = field === 'quantity' || field === 'unitPrice' || isManualTotalField;

    newItems[index] = {
      ...newItems[index],
      [field]: isNumericField ? (parseFloat(value) || null) : value,
    };

    if (autoCalculateTotal) {
      newItems[index].totalPrice = (newItems[index].quantity || 0) * (newItems[index].unitPrice || 0);
    }

    setQuotationData((prev) => ({ ...prev, items: newItems }));
  };

  const handleDescriptionChange = (index, value) => {
    handleItemChange(index, 'description', value);
    setDescDropdownIndex(index);
    searchItemDescriptionSuggestions(value);
  };

  const readImageFileForItem = (file, index, trim = 0) => {
    if (!file || !file.type.startsWith('image/')) {
      console.warn('[Quotation] readImageFileForItem: no valid image file', file);
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const compressed = await compressImageDataUrl(reader.result, 1000, 0.6, trim);
        handleItemImageChange(index, compressed);
      } catch (err) {
        console.error('[Quotation] compressImageDataUrl failed:', err);
        handleItemImageChange(index, reader.result);
      }
    };
    reader.onerror = (err) => console.error('[Quotation] FileReader error:', err);
    reader.readAsDataURL(file);
  };

  const handleItemImageChange = (index, dataUrl) => {
    setQuotationData((prev) => {
      const items = [...prev.items];
      items[index] = { ...items[index], image: dataUrl };
      return { ...prev, items };
    });
  };

  const removeItemImage = (index) => {
    setQuotationData((prev) => {
      const items = [...prev.items];
      items[index] = { ...items[index], image: undefined };
      return { ...prev, items };
    });
  };

  const handleDescriptionPaste = (e, index) => {
    const clipboardItems = e.clipboardData?.items;

    if (clipboardItems) {
      const imageItems = Array.from(clipboardItems).filter(
        (item) => item.type.startsWith('image/') && item.type !== 'image/svg+xml'
      );

      for (const clipboardItem of imageItems) {
        const file = clipboardItem.getAsFile();
        if (file) {
          readImageFileForItem(file, index, 4);
          e.preventDefault();
          return;
        }
      }
    }

    const clipboardFiles = e.clipboardData?.files;
    if (clipboardFiles?.length) {
      for (const file of clipboardFiles) {
        if (file.type.startsWith('image/') && file.type !== 'image/svg+xml') {
          readImageFileForItem(file, index, 4);
          e.preventDefault();
          return;
        }
      }
    }
  };

  const handleDescriptionDrop = (e, index) => {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    readImageFileForItem(file, index);
  };

  const handleDescriptionDragOver = (e) => e.preventDefault();

  const handleDiscountPopup = () => {
    setDiscountInput(quotationData.discount.toString());
    setShowDiscountPopup(true);
  };

  const applyDiscount = () => {
    const value = Math.max(0, Math.min(parseFloat(discountInput) || 0, subtotal));
    setQuotationData((prev) => ({ ...prev, discount: value }));
    setShowDiscountPopup(false);
    setDiscountInput('');
  };

  const cancelDiscount = () => {
    setShowDiscountPopup(false);
    setDiscountInput('');
  };

  const handleTermTemplateChange = (e) => {
    const key = e.target.value;
    const newTerms = TERM_TEMPLATES[key] || DEFAULT_PAYMENT_TERMS;
    setTermTemplate(key);
    setPaymentTerms(newTerms);
    setTermKeys(newTerms.map(() => generateTermKey()));
  };

  const addPaymentTerm = () => {
    setPaymentTerms((prev) => [...prev, '']);
    setTermKeys((prev) => [...prev, generateTermKey()]);
  };
  const addPaymentTermHeading = () => {
    setPaymentTerms((prev) => [...prev, '## ']);
    setTermKeys((prev) => [...prev, generateTermKey()]);
  };

  const updatePaymentTerm = (index, value) => {
    const updated = [...paymentTerms];
    updated[index] = isTermHeading(updated[index]) ? `## ${value}` : value;
    setPaymentTerms(updated);
  };

  const removePaymentTerm = (index) => {
    if (paymentTerms.length <= 1) return;
    setPaymentTerms((prev) => prev.filter((_, i) => i !== index));
    setTermKeys((prev) => prev.filter((_, i) => i !== index));
  };

  const moveTerm = (fromIndex, toIndex) => {
    setPaymentTerms((prev) => {
      if (toIndex < 0 || toIndex >= prev.length) return prev;
      const updated = [...prev];
      const [moved] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, moved);
      return updated;
    });
    setTermKeys((prev) => {
      if (toIndex < 0 || toIndex >= prev.length) return prev;
      const updated = [...prev];
      const [moved] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, moved);
      return updated;
    });
  };

  const moveTermUp = (index) => moveTerm(index, index - 1);
  const moveTermDown = (index) => moveTerm(index, index + 1);

  const addCustomField = () => setCustomFields((prev) => [...prev, buildCustomField()]);

  const updateCustomFieldLabel = (id, label) =>
    setCustomFields((prev) => prev.map((field) => (field.id === id ? { ...field, label } : field)));

  const updateCustomFieldValue = (id, value) =>
    setCustomFields((prev) => prev.map((field) => (field.id === id ? { ...field, value } : field)));

  const removeCustomField = (id) => setCustomFields((prev) => prev.filter((field) => field.id !== id));

  const removeTotalRow = () => setShowTotalRow(false);
  const restoreTotalRow = () => setShowTotalRow(true);
  const handleManualTotalChange = (e) => setManualTotal(e.target.value);
  const handleManualTotalBlur = () => { if (manualTotal === '') setManualTotal(null); };
  const resetManualTotal = () => setManualTotal(null);

  const toggleDiscountInTotal = () => setShowDiscountInTotal((prev) => !prev);
  const toggleCeoMode = () => setCeoMode((prev) => (prev === 'CEO' ? 'MANAGING DIRECTOR' : 'CEO'));
  const getSignatoryName = () => SIGNATORY_MAP[ceoMode] || SIGNATORY_MAP.CEO;

  const handleCompanySelect = (company) => {
    setQuotationData((prev) => ({ ...prev, vendor: company.vendor, attention: company.attention, designation: company.designation }));
    setCompanyDropdown(false);
  };

  const handleAttentionSelect = (company) => {
    setQuotationData((prev) => ({ ...prev, attention: company.attention, designation: company.designation }));
    setAttnDropdown(false);
  };

  const handleVendorChange = (value) => {
    setQuotationData((prev) => ({ ...prev, vendor: value }));
    if (value.trim()) {
      setCompanyDropdown(true);
      if (!companies.length) fetchCompanies();
    } else {
      setCompanyDropdown(false);
    }
  };

  const handleAttentionChange = (value) => {
    setQuotationData((prev) => ({ ...prev, attention: value }));
    if (value.trim()) {
      setAttnDropdown(true);
      if (!companies.length) fetchCompanies();
    } else {
      setAttnDropdown(false);
    }
  };

  const handleVendorInputChange = (e) => handleVendorChange(e.target.value);
  const handleAttentionInputChange = (e) => handleAttentionChange(e.target.value);
  const handleDesignationChange = (e) => setQuotationData((prev) => ({ ...prev, designation: e.target.value }));
  const handleLocationChange = (e) => setQuotationData((prev) => ({ ...prev, location: e.target.value }));
  const handleRequestTextChange = (e) => setQuotationData((prev) => ({ ...prev, requestText: e.target.value }));
  const handleNoticeTextChange = (e) => setQuotationData((prev) => ({ ...prev, noticeText: e.target.value }));
  const handlePriceStatementTextChange = (e) => setQuotationData((prev) => ({ ...prev, priceStatementText: e.target.value }));
  const handleContactTextChange = (e) => setQuotationData((prev) => ({ ...prev, contactText: e.target.value }));
  const handleDiscountInputChange = (e) => setDiscountInput(e.target.value);

  const handleRowMouseEnter = (index) => setShowAddButton(index);
  const handleRowMouseLeave = () => setShowAddButton(null);

  const handleDiscountButtonMouseEnter = () => setShowDiscount(true);
  const handleDiscountButtonMouseLeave = () => setShowDiscount(false);

  const filteredCompanies = filterCompaniesByField(companies, 'vendor', quotationData.vendor);
  const filteredAttentions = filterCompaniesByField(companies, 'attention', quotationData.attention);

  const persistQuotation = async (sendForApproval) => {
    if (!quotationData.vendor || !quotationData.attention || !quotationData.designation || !quotationData.items.some((item) => itemHasContent(item, columns))) {
      setSaveStatus('Please fill in all required fields');
      return false;
    }

    setIsLoading(true);
    setSaveStatus(isAmendmentMode ? 'Processing Amendment...' : isEditMode ? 'Updating...' : 'Saving...');

    try {
      const payload = {
        quotationRef: quotationData.quotationRef,
        date: quotationData.date,
        company: {
          vendor: quotationData.vendor,
          attention: quotationData.attention,
          designation: quotationData.designation,
        },
        location: quotationData.location,
        customFields,
        requestText: quotationData.requestText,
        noticeText: quotationData.noticeText,
        priceStatementText: quotationData.priceStatementText,
        contactText: quotationData.contactText,
        columns,
        items: quotationData.items.filter((item) => itemHasContent(item, columns)),
        termsAndConditions: ['Terms & Conditions', ...paymentTerms],
        quotationCounter,
        discount: quotationData.discount,
        showTotalRow,
        manualTotal: parsedManualTotal,
        showDiscountInTotal,
        signatures: {
          authorizedSignatory: getSignatoryName(),
          authorizedSignatoryTitle: ceoMode,
        },
        isAmendmented: isAmendmentMode ? true : false,
        editLastAmendment: isEditAmendmentMode,
        ...(isAmendmentMode && {
          accountsSigned: false,
          managerSigned: false,
          ceoSigned: false,
          isAmendment: true,
          amendmentDate: new Date().toLocaleDateString('en-GB'),
        }),
      };

      if (showDiscountInTotal) payload.totalDiscountAmount = finalTotal;
      else payload.totalAmount = finalTotal;

      if (complaintId) payload.complaintId = complaintId;

      const endpoint = (isEditMode || isAmendmentMode)
        ? `/quotation/${encodeURIComponent(quotationData.quotationRef)}`
        : `/quotation`;
      const method = (isEditMode || isAmendmentMode) ? 'PUT' : 'POST';

      const result = await createOrUpdateQuotation(endpoint, method, payload);

      if (!result.success) {
        setSaveStatus(`Error: ${result.message || 'Operation failed'}`);
        return false;
      }

      if (sendForApproval) {
        const submitResponse = await submitQuotationForApproval(quotationData.quotationRef);
        const submitResult = await submitResponse.json();
        if (!submitResponse.ok || !submitResult.success) {
          setSaveStatus(`Error: ${submitResult.message || 'Failed to send for approval'}`);
          return false;
        }
      }

      if (isDraftMode) draft.markFinished();

      const amendmentMessage = sendForApproval ? 'Amendment saved and sent for approval!' : 'Amendment saved successfully!';
      const msg = isAmendmentMode ? amendmentMessage : isEditMode ? 'Quotation updated successfully!' : 'Quotation saved successfully!';
      setSaveStatus(msg);
      setTimeout(() => {
        setSaveStatus('');
        if (isAmendmentMode) {
          navigate(`/quotation/report/${encodeURIComponent(quotationData.quotationRef)}/amendment/${true}`);
        } else {
          navigate(`/quotation/report/${encodeURIComponent(quotationData.quotationRef)}`);
        }
      }, 1500);
      return true;
    } catch (error) {
      console.error('[Quotation] saveQuotationData error:', error);
      setSaveStatus('Error saving quotation. Please try again.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const saveQuotationData = () => persistQuotation(false);

  const saveQuotationDraft = async () => {
    const isSaved = await draft.saveNow();
    setSaveStatus(isSaved ? 'Draft saved' : 'Error: Draft could not be saved');
    setTimeout(() => setSaveStatus(''), 2500);
  };

  const discardQuotationDraft = async () => {
    if (!window.confirm('Discard this draft and release its reference number?')) return;
    await draft.discard();
    navigate(-1);
  };
  const saveQuotationAndSend = () => persistQuotation(true);

  return {
    ...headerMerge,
    companyRef,
    attnRef,
    discountPopupRef,

    isEditMode,
    isAmendmentMode,
    isDuplicateMode,
    showImport,
    openImport,
    closeImport,
    importQuotation,

    quotationData,
    columns,
    paymentTerms,
    termKeys,
    termTemplate,
    customFields,
    quotationCounter,
    ceoMode,
    amendmentNumber,
    companyDropdown,
    attnDropdown,
    showDiscount,
    showDiscountPopup,
    discountInput,
    showAddButton,
    companies,
    isDescriptionSearchLoading,
    isDescriptionLoadingMore,
    descriptionHasMore,
    loadMoreDescriptionSuggestions,
    descDropdownIndex,
    isLoading,
    saveStatus,
    showDiscountInTotal,

    autoCalculateTotal,
    undo,
    redo,
    canUndo,
    canRedo,
    subtotal,
    totalAmount,
    finalTotal,
    showTotalRow,
    manualTotal,
    filteredCompanies,
    filteredAttentions,

    updateColumnLabel,
    addColumn,
    addTotalColumn,
    removeColumn,
    moveColumn,
    addItemRow,
    moveItem,
    moveItemUp,
    moveItemDown,
    removeItem,
    handleItemChange,
    handleItemImageChange,
    removeItemImage,
    handleDescriptionPaste,
    handleDescriptionDrop,
    handleDescriptionDragOver,
    handleDescriptionFocus,
    handleDescriptionChange,
    getFilteredItemDescriptions,
    handleDescriptionSelect,
    handleDiscountPopup,
    applyDiscount,
    cancelDiscount,
    addPaymentTerm,
    addPaymentTermHeading,
    handleTermTemplateChange,
    updatePaymentTerm,
    removePaymentTerm,
    moveTerm,
    moveTermUp,
    moveTermDown,
    addCustomField,
    updateCustomFieldLabel,
    updateCustomFieldValue,
    removeCustomField,
    removeTotalRow,
    restoreTotalRow,
    handleManualTotalChange,
    handleManualTotalBlur,
    resetManualTotal,
    toggleDiscountInTotal,
    toggleCeoMode,
    getSignatoryName,
    handleCompanySelect,
    handleAttentionSelect,
    handleVendorInputChange,
    handleAttentionInputChange,
    handleDesignationChange,
    handleLocationChange,
    handleRequestTextChange,
    handleNoticeTextChange,
    handlePriceStatementTextChange,
    handleContactTextChange,
    handleDiscountInputChange,
    handleRowMouseEnter,
    handleRowMouseLeave,
    handleDiscountButtonMouseEnter,
    handleDiscountButtonMouseLeave,
    saveQuotationData,
    saveQuotationAndSend,
    isDraftMode,
    saveQuotationDraft,
    discardQuotationDraft,
  };
};

export default useQuotationForm;