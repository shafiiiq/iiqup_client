import { useRef, useState } from 'react';

import Controls from '@/shared/components/widgets/controls/Controls';
import { StableInput } from '@/shared/components/widgets/input/StableField';
import RichField from '@/shared/components/widgets/input/RichField';
import { stripHtml } from '@/shared/components/widgets/input/richText';
import QuotationImportOverlay from './QuotationImportOverlay';
import QuotationHeaderContextMenu from './fragments/QuotationHeaderContextMenu';
import QuotationHeaderLabelEditor from './fragments/QuotationHeaderLabelEditor';
import QuotationHeaderLabel from '../../shared/components/QuotationHeaderLabel';
import { resolveHeaderCells } from '../../shared/helper/quotation.header.cell.helper';
import DescriptionSuggestionSkeleton from './fragments/DescriptionSuggestionSkeleton';
import LoadMoreSentinel from '../../list/components/fragments/LoadMoreSentinel';
import A2Paper, { A2PaginationEngine, groupBlocksBySection } from '@/shared/components/widgets/paper/A2Paper';

import { useQuotationForm } from '../hooks/useQuotationForm';
import { formatCurrency, isTermHeading, getTermText, buildTermNumbers } from '../helper/quotation.form.helper';
import { SHARED_BTN, CONFIRMATION_HEADING, TERM_TEMPLATE_LABELS } from '../constants/quotation.form.constant';
import './QuotationForm.css';

function ClosingSection({
  noticeText,
  priceStatementText,
  contactText,
  handleNoticeTextChange,
  handlePriceStatementTextChange,
  handleContactTextChange,
  vendor,
  getSignatoryName,
  toggleCeoMode,
  ceoMode,
}) {
  return (
    <>
      <div className="features screen quotation form terms-extra">
        <RichField
          multiline
          className="features screen quotation form notice-text-input"
          value={noticeText}
          onChange={handleNoticeTextChange}
        />
        <RichField
          multiline
          className="features screen quotation form price-statement-input"
          value={priceStatementText}
          onChange={handlePriceStatementTextChange}
        />
        <RichField
          multiline
          className="features screen quotation form contact-text-input"
          value={contactText}
          onChange={handleContactTextChange}
        />
      </div>

      <div className="features screen quotation form closing-row">
        <div className="features screen quotation form closing-left">
          <div className="features screen quotation form thank-you-text">Thank You,</div>
          <div className="features screen quotation form signature-space" />
          <div className="features screen quotation form signatory-name">{getSignatoryName()}</div>
          <span className="features screen quotation form toggle-field ceo-toggle" onClick={toggleCeoMode}>({ceoMode})</span>
        </div>

        <div className="features screen quotation form closing-right-box">
          <div className="features screen quotation form confirmation-heading">{CONFIRMATION_HEADING}</div>
          <div className="features screen quotation form confirmation-text">
            Customer {vendor || '__________'} should fully understand and comply with all the above terms and conditions. Any lapse/negligence, supplier AL ANSARI TRANSPORT &amp; ENTERPRISES WLL has full right to withdraw the equipment without any notice.
          </div>
          <div className="features screen quotation form confirmation-field">Authorized Person Name &amp; Signature:</div>
          <div className="features screen quotation form confirmation-field-row">
            <span>Company Stamp:</span>
            <span>Date:</span>
          </div>
        </div>
      </div>
    </>
  );
}

function QuotationForm({ edit, amendment, amendmentUpdate, editAmendment, duplicate }) {
  const firstPageRef = useRef();
  const quotationForm = useQuotationForm({ edit, amendment, amendmentUpdate, editAmendment, duplicate });

  const {
    quotationData,
    columns,
    paymentTerms,
    customFields,
    subtotal,
    finalTotal,
    showTotalRow,
    manualTotal,
    removeTotalRow,
    restoreTotalRow,
    handleManualTotalChange,
    handleManualTotalBlur,
    resetManualTotal,
    showDiscountInTotal,
    showDiscount,
    showAddButton,
    isLoading,
    updateColumnLabel,
    removeColumn,
    addColumn,
    moveColumn,
    addTotalColumn,
    addItemRow,
    moveItemUp,
    moveItemDown,
    removeItem,
    handleItemChange,
    undo,
    redo,
    canUndo,
    canRedo,
    removeItemImage,
    handleDescriptionPaste,
    handleDescriptionDrop,
    handleDescriptionDragOver,
    handleRowMouseEnter,
    handleRowMouseLeave,
    handleDiscountPopup,
    handleDiscountButtonMouseEnter,
    handleDiscountButtonMouseLeave,
    toggleDiscountInTotal,
    updatePaymentTerm,
    removePaymentTerm,
    moveTermUp,
    moveTermDown,
    addPaymentTerm,
    addPaymentTermHeading,
    termTemplate,
    termKeys,
    handleTermTemplateChange,
    updateCustomFieldLabel,
    updateCustomFieldValue,
    removeCustomField,
    addCustomField,
  } = quotationForm;

  const termNumbers = buildTermNumbers(paymentTerms);

  const snCellRefs = useRef({});

  const handleRowKeyDown = (e, absoluteIndex) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (absoluteIndex === 0) return;
      moveItemUp(absoluteIndex);
      setSelectedRowIndex(absoluteIndex - 1);
      requestAnimationFrame(() => snCellRefs.current[absoluteIndex - 1]?.focus());
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (absoluteIndex === quotationData.items.length - 1) return;
      moveItemDown(absoluteIndex);
      setSelectedRowIndex(absoluteIndex + 1);
      requestAnimationFrame(() => snCellRefs.current[absoluteIndex + 1]?.focus());
    }
  };

  const buildItemRow = (item, absoluteIndex) => (
    <tr
      key={item.id}
      className={selectedRowIndex === absoluteIndex ? 'features screen quotation form row-selected' : undefined}
    >
      <td
        ref={(el) => { if (el) snCellRefs.current[absoluteIndex] = el; }}
        className="features screen quotation form sn-cell"
        onMouseEnter={() => handleRowMouseEnter(absoluteIndex)}
        onMouseLeave={handleRowMouseLeave}
        onClick={() => setSelectedRowIndex(absoluteIndex)}
        tabIndex={0}
        onKeyDown={(e) => handleRowKeyDown(e, absoluteIndex)}
        title="Click, then use ↑/↓ to reorder"
        style={{ cursor: 'pointer' }}
      >
        {item.id}
        {showAddButton === absoluteIndex && (
          <Controls
            justify="end"
            wrap={false}
            gap="4px"
            className="features screen quotation form row-controls"
            items={[
              {
                ...SHARED_BTN,
                text: '+',
                onClick: () => addItemRow(absoluteIndex),
                colorScheme: 'success-700',
                width: '20px',
                height: '20px',
                title: 'Add Row',
                font: 'sm',
                padding: '0',
                type: 'submit',
                cursor: 'allowed',
              },
              ...(quotationData.items.length > 1 ? [{
                ...SHARED_BTN,
                text: '-',
                onClick: () => removeItem(absoluteIndex),
                colorScheme: 'error-700',
                width: '20px',
                height: '20px',
                title: 'Remove Row',
                font: 'sm',
                padding: '0',
                type: 'submit',
                cursor: 'allowed',
              }] : []),
            ]}
          />
        )}
      </td>

      {columns.map((col) => (
        <td key={col.id}>
          {col.id === 'description' ? (
            <div
              className="features screen quotation form description-cell"
              onPaste={(e) => handleDescriptionPaste(e, absoluteIndex)}
              onDrop={(e) => handleDescriptionDrop(e, absoluteIndex)}
              onDragOver={handleDescriptionDragOver}
            >
              <span
                className="features screen quotation form dropdown-container"
                onFocus={() => quotationForm.handleDescriptionFocus(absoluteIndex)}
              >
                <RichField
                  multiline
                  className="features screen quotation form table-input description-input"
                  value={item[col.id] ?? ''}
                  onChange={(e) => quotationForm.handleDescriptionChange(absoluteIndex, e.target.value)}
                  placeholder={`Enter ${stripHtml(col.label).toLowerCase()}, or paste/drop an image here`}
                />
                {quotationForm.descDropdownIndex === absoluteIndex && (quotationForm.isDescriptionSearchLoading || quotationForm.getFilteredItemDescriptions(absoluteIndex).length > 0) && (
                  <div className="features screen quotation form dropdown-menu">
                    <div className="features screen quotation form dropdown-options description-options">
                      {quotationForm.isDescriptionSearchLoading ? (
                        <DescriptionSuggestionSkeleton />
                      ) : (
                        quotationForm.getFilteredItemDescriptions(absoluteIndex).map((desc, idx) => (
                          <div
                            key={idx}
                            className="features screen quotation form dropdown-option desc-option"
                            onMouseDown={() => quotationForm.handleDescriptionSelect(absoluteIndex, desc)}
                          >
                            <div className="features screen quotation form company-name">{stripHtml(desc.description)}</div>
                            {desc.image && (
                              <img src={desc.image} alt="" className="features screen quotation form desc-option-image" />
                            )}
                          </div>
                        ))
                      )}
                      {!quotationForm.isDescriptionSearchLoading && (
                        <>
                          {quotationForm.isDescriptionLoadingMore && <DescriptionSuggestionSkeleton count={2} />}
                          <LoadMoreSentinel
                            onVisible={quotationForm.loadMoreDescriptionSuggestions}
                            disabled={quotationForm.isDescriptionLoadingMore || !quotationForm.descriptionHasMore}
                            loading={false}
                          />
                        </>
                      )}
                    </div>
                  </div>
                )}
              </span>
              {item.image && (
                <div className="features screen quotation form description-image-wrap">
                  <img
                    src={item.image}
                    alt="Item attachment"
                    className="features screen quotation form description-image"
                  />
                  <button
                    type="button"
                    className="features screen quotation form remove-description-image-btn"
                    onClick={() => removeItemImage(absoluteIndex)}
                    title="Remove image"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          ) : col.type === 'calculated' ? (
            <span className="features screen quotation form calculated-total">{formatCurrency(item[col.id])}</span>
          ) : col.type === 'number' ? (
            <StableInput
              type="number"
              className="features screen quotation form table-input number-input"
              value={item[col.id] ?? ''}
              onChange={(e) => handleItemChange(absoluteIndex, col.id, e.target.value)}
              step="0.01"
            />
          ) : (
            <RichField
              multiline
              className="features screen quotation form table-input description-input"
              value={item[col.id] ?? ''}
              onChange={(e) => handleItemChange(absoluteIndex, col.id, e.target.value)}
              placeholder={`Enter ${stripHtml(col.label).toLowerCase()}`}
            />
          )}
        </td>
      ))}
    </tr>
  );

  const buildDiscountRow = () => (
    <tr key="discount">
      <td colSpan={columns.length} className="features screen quotation form total-label">Discount (QR)</td>
      <td className="features screen quotation form calculated-total discount-amount">-{formatCurrency(quotationData.discount)}</td>
    </tr>
  );

  const buildTotalRow = () => (
    <tr key="total">
      <td colSpan={columns.length} className="features screen quotation form total-label">
        <span
          className="features screen quotation form toggle-field"
          onClick={toggleDiscountInTotal}
          title="Click to toggle between with/without discount"
        >
          {showDiscountInTotal ? 'Total Amount After Discount (QR)' : 'Total Amount (QR)'}
        </span>
        {showDiscountInTotal && (
          <div className="features screen quotation form discount-controls">
            <Controls
              justify="start"
              wrap={false}
              items={[{
                text: quotationData.discount > 0 ? 'Edit Discount' : 'Add Discount',
                onClick: handleDiscountPopup,
                onMouseEnter: handleDiscountButtonMouseEnter,
                onMouseLeave: handleDiscountButtonMouseLeave,
                colorScheme: isLoading ? 'blue-900' : 'blue-800',
                width: '120px',
                height: '20px',
                font: 'sm',
                type: isLoading ? 'disabled' : 'submit',
                cursor: 'allowed',
                ...SHARED_BTN,
              }]}
            />
            {showDiscount && (
              <div className="features screen quotation form discount-info">
                Subtotal: {subtotal.toFixed(2)} QR<br />
                Discount: {quotationData.discount.toFixed(2)} QR
              </div>
            )}
          </div>
        )}
        <button
          type="button"
          className="features screen quotation form remove-term-btn"
          onClick={removeTotalRow}
          title="Remove total row"
        >
          ×
        </button>
      </td>
      <td className="features screen quotation form calculated-total final-total">
        <div className="features screen quotation form final-total-wrap">
          <input
            type="number"
            className="features screen quotation form table-input number-input final-total-input"
            value={manualTotal !== null ? manualTotal : Number(finalTotal.toFixed(2))}
            onChange={handleManualTotalChange}
            onBlur={handleManualTotalBlur}
            step="0.01"
            title="Auto-calculated. Type to override."
          />
          {manualTotal !== null && (
            <button
              type="button"
              className="features screen quotation form reset-total-btn"
              onClick={resetManualTotal}
              title="Back to auto calculation"
            >
              ↺
            </button>
          )}
        </div>
      </td>
    </tr >
  );

  const [selectedTermIndex, setSelectedTermIndex] = useState(null);
  const [selectedRowIndex, setSelectedRowIndex] = useState(null);
  const [dragColumnIndex, setDragColumnIndex] = useState(null);

  const handleTermKeyDown = (e, absoluteIndex) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (absoluteIndex === 0) return;
      moveTermUp(absoluteIndex);
      setSelectedTermIndex(absoluteIndex - 1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (absoluteIndex === paymentTerms.length - 1) return;
      moveTermDown(absoluteIndex);
      setSelectedTermIndex(absoluteIndex + 1);
    }
  };

  const buildTermLi = (term, absoluteIndex, number) => {
    const heading = isTermHeading(term);
    const isSelected = selectedTermIndex === absoluteIndex;
    return (
      <li
        key={termKeys[absoluteIndex] ?? absoluteIndex}
        className={`features screen quotation form payment-term-item${heading ? ' term-heading' : ''}${isSelected ? ' term-selected' : ''}`}
        title="Click a term, then use ↑/↓ to reorder"
      >
        {!heading && <span className="features screen quotation form term-bullet">{number}.</span>}
        <RichField
          className={`features screen quotation form payment-term-input${heading ? ' term-heading-input' : ''}`}
          value={getTermText(term)}
          onChange={(e) => updatePaymentTerm(absoluteIndex, e.target.value)}
          onFocus={() => setSelectedTermIndex(absoluteIndex)}
          onKeyDown={(e) => handleTermKeyDown(e, absoluteIndex)}
          placeholder={heading ? 'Enter sub heading' : 'Enter term'}
        />
        <button className="features screen quotation form remove-term-btn" onClick={() => removePaymentTerm(absoluteIndex)} title="Remove term">
          ×
        </button>
      </li>
    );
  };

  const blocks = [
    ...quotationData.items.map((item, absoluteIndex) => ({
      key: `item-${item.id}`,
      section: 'item',
      row: buildItemRow(item, absoluteIndex),
      content: (
        <table className="features screen quotation form items-table">
          <tbody>{buildItemRow(item, absoluteIndex)}</tbody>
        </table>
      ),
    })),
    ...(showTotalRow && showDiscountInTotal && quotationData.discount > 0 ? [{
      key: 'discount',
      section: 'item',
      row: buildDiscountRow(),
      content: (
        <table className="features screen quotation form items-table">
          <tbody>{buildDiscountRow()}</tbody>
        </table>
      ),
    }] : []),
    ...(showTotalRow ? [{
      key: 'total',
      section: 'item',
      row: buildTotalRow(),
      content: (
        <table className="features screen quotation form items-table">
          <tbody>{buildTotalRow()}</tbody>
        </table>
      ),
    }] : []),
    ...paymentTerms.map((term, absoluteIndex) => ({
      key: `term-${absoluteIndex}`,
      section: 'term',
      li: buildTermLi(term, absoluteIndex, termNumbers[absoluteIndex]),
      content: (
        <table className="features screen quotation form terms-table">
          <tbody>
            <tr>
              <td className="features screen quotation form terms-header-large term-measure">
                <ul className="features screen quotation form payment-terms-list">
                  {buildTermLi(term, absoluteIndex, termNumbers[absoluteIndex])}
                </ul>
              </td>
            </tr>
          </tbody>
        </table>
      ),
    })),
    {
      key: 'closing',
      section: 'closing',
      content: (
        <ClosingSection
          noticeText={quotationData.noticeText}
          priceStatementText={quotationData.priceStatementText}
          contactText={quotationData.contactText}
          handleNoticeTextChange={quotationForm.handleNoticeTextChange}
          handlePriceStatementTextChange={quotationForm.handlePriceStatementTextChange}
          handleContactTextChange={quotationForm.handleContactTextChange}
          vendor={quotationData.vendor}
          getSignatoryName={quotationForm.getSignatoryName}
          toggleCeoMode={quotationForm.toggleCeoMode}
          ceoMode={quotationForm.ceoMode}
        />
      ),
    },
  ];

  const renderItemGroup = (group) => (
    <table key="items" className="features screen quotation form items-table">
      <thead>
        <tr>
          <th className="features screen quotation form sn-header">SN</th>
          {resolveHeaderCells(columns).map(({ column: col, span, startIndex: colIndex }) => (
            <th
              key={col.id}
              colSpan={span}
              className={[
                quotationForm.selectedHeaderIds.includes(col.id) ? 'features screen quotation form header-selected' : '',
                quotationForm.isMultiSelectActive ? 'features screen quotation form header-multiselect' : '',
              ].filter(Boolean).join(' ') || undefined}
              onClick={(e) => quotationForm.handleHeaderClick(e, col.id)}
              onContextMenu={(e) => quotationForm.handleHeaderContextMenu(e, { column: col, span })}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (dragColumnIndex === null || dragColumnIndex === colIndex) return;
                moveColumn(dragColumnIndex, colIndex);
                setDragColumnIndex(null);
              }}
            >
              <div className="features screen quotation form column-header-cell">
                {col.type !== 'calculated' && (
                  <span
                    className="features screen quotation form column-drag-handle"
                    draggable
                    onDragStart={() => setDragColumnIndex(colIndex)}
                    onDragEnd={() => setDragColumnIndex(null)}
                    title="Drag to reorder"
                  >
                    ⋮⋮
                  </span>
                )}
                {col.type === 'calculated' ? (
                  <span className="features screen quotation form fixed-column-label">
                    <QuotationHeaderLabel label={col.label} />
                  </span>
                ) : (
                  <QuotationHeaderLabelEditor
                    label={col.label}
                    onChange={(e) => updateColumnLabel(col.id, e.target.value)}
                  />
                )}
                {col.type !== 'calculated' && (
                  <button
                    className="features screen quotation form remove-column-btn"
                    onClick={() => addColumn(col.id)}
                    title="Insert column after"
                  >
                    +
                  </button>
                )}
                <button
                  className="features screen quotation form remove-column-btn"
                  onClick={() => removeColumn(col.id)}
                  title="Remove column"
                >
                  ×
                </button>
              </div>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{group.blocks.map((b) => b.row)}</tbody>
    </table>
  );

  const renderTermGroup = (group) => {
    const showHeader = group.blocks[0]?.key === 'term-0';
    const isLastTermsGroup = paymentTerms.length > 0 && group.blocks.some((b) => b.key === `term-${paymentTerms.length - 1}`);

    return (
      <table key="terms" className="features screen quotation form terms-table">
        <tbody>
          <tr className="features screen quotation form terms-row-large">
            <td className="features screen quotation form terms-header-large">
              <div className="features screen quotation form payment-terms-container">
                {showHeader && (
                  <div className="features screen quotation form payment-terms-header-row">
                    <span className="features screen quotation form payment-terms-header">Terms &amp; Conditions</span>
                    <select
                      className="features screen quotation form term-template-select"
                      value={termTemplate}
                      onChange={handleTermTemplateChange}
                    >
                      {Object.entries(TERM_TEMPLATE_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                  </div>
                )}
                <ul className="features screen quotation form payment-terms-list">{group.blocks.map((b) => b.li)}</ul>
                {isLastTermsGroup && (
                  <Controls
                    justify="start"
                    gap="8px"
                    items={[{
                      text: '+ Add Term',
                      onClick: addPaymentTerm,
                      colorScheme: 'lime-800',
                      width: '140px',
                      height: '30px',
                      font: 'sm',
                      type: 'submit',
                      cursor: 'pointer',
                      ...SHARED_BTN,
                    }, {
                      text: '+ Add Heading',
                      onClick: addPaymentTermHeading,
                      colorScheme: 'primary-800',
                      width: '140px',
                      height: '30px',
                      font: 'sm',
                      type: 'submit',
                      cursor: 'pointer',
                      ...SHARED_BTN,
                    }]}
                  />
                )}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    );
  };

  const renderGroup = (group) => {
    if (group.section === 'item') return renderItemGroup(group);
    if (group.section === 'term') return renderTermGroup(group);
    return group.blocks[0].content;
  };

  const headerNode = (
    <>
      {quotationForm.isAmendmentMode && (
        <div className="features screen quotation form amendment-banner">[AMENDMENT {quotationForm.amendmentNumber}]</div>
      )}
      <div className="features screen quotation form top-divider" />
      <div className="features screen quotation form title">QUOTATION</div>

      <div className="features screen quotation form details">
        <table className="features screen quotation form details-table">
          <tbody>
            <tr>
              <td className="features screen quotation form left-col">

                <div className="features screen quotation form detail-item">
                  TO :
                  <span className="features screen quotation form dropdown-container" ref={quotationForm.companyRef}>
                    <StableInput
                      type="text"
                      className="features screen quotation form editable-input company-input"
                      value={quotationData.vendor}
                      onChange={quotationForm.handleVendorInputChange}
                      placeholder="Enter company name"
                    />
                    {quotationForm.companyDropdown && quotationForm.filteredCompanies.length > 0 && (
                      <div className="features screen quotation form dropdown-menu">
                        <div className="features screen quotation form dropdown-options">
                          {quotationForm.filteredCompanies.map((company, idx) => (
                            <div key={idx} className="features screen quotation form dropdown-option" onClick={() => quotationForm.handleCompanySelect(company)}>
                              <div className="features screen quotation form company-name">{company.vendor}</div>
                              <div className="features screen quotation form company-details">{company.attention} - {company.designation}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </span>
                </div>

                <div className="features screen quotation form detail-item">
                  ATTN :
                  <span className="features screen quotation form dropdown-container" ref={quotationForm.attnRef}>
                    <StableInput
                      type="text"
                      className="features screen quotation form editable-input attention-input"
                      value={quotationData.attention}
                      onChange={quotationForm.handleAttentionInputChange}
                      placeholder="Enter attention name"
                    />
                    {quotationForm.attnDropdown && quotationForm.filteredAttentions.length > 0 && (
                      <div className="features screen quotation form dropdown-menu">
                        <div className="features screen quotation form dropdown-options">
                          {quotationForm.filteredAttentions.map((company, idx) => (
                            <div key={idx} className="features screen quotation form dropdown-option" onClick={() => quotationForm.handleAttentionSelect(company)}>
                              <div className="features screen quotation form attention-name">{company.attention}</div>
                              <div className="features screen quotation form attention-designation">{company.designation}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </span>
                </div>

                <div className="features screen quotation form detail-item">
                  DESIGNATION :
                  <StableInput
                    type="text"
                    className="features screen quotation form editable-input designation-input"
                    value={quotationData.designation}
                    onChange={quotationForm.handleDesignationChange}
                    placeholder="Enter designation"
                  />
                </div>

              </td>

              <td className="features screen quotation form right-col">
                <div className="features screen quotation form detail-item">DATE : <span className="features screen quotation form non-editable">{quotationData.date}</span></div>

                <div className="features screen quotation form detail-item">
                  LOCATION :
                  <StableInput
                    type="text"
                    className="features screen quotation form editable-input designation-input"
                    value={quotationData.location}
                    onChange={quotationForm.handleLocationChange}
                    placeholder="Enter location"
                  />
                </div>

                {customFields.map((field) => (
                  <div className="features screen quotation form detail-item custom-field-item" key={field.id}>
                    <StableInput
                      type="text"
                      className="features screen quotation form editable-input custom-field-label-input"
                      value={field.label}
                      onChange={(e) => updateCustomFieldLabel(field.id, e.target.value)}
                      placeholder="Field name"
                    />
                    :
                    <StableInput
                      type="text"
                      className="features screen quotation form editable-input custom-field-value-input"
                      value={field.value}
                      onChange={(e) => updateCustomFieldValue(field.id, e.target.value)}
                      placeholder="Field value"
                    />
                    <button
                      type="button"
                      className="features screen quotation form remove-term-btn"
                      onClick={() => removeCustomField(field.id)}
                      title="Remove field"
                    >
                      ×
                    </button>
                  </div>
                ))}

                <div className="features screen quotation form detail-item">
                  REF NO : <span className="features screen quotation form non-editable">
                    {quotationForm.isAmendmentMode && quotationForm.amendmentNumber > 1
                      ? `REV ${quotationForm.amendmentNumber - 1} (${quotationData.quotationRef})`
                      : quotationData.quotationRef}
                  </span>
                </div>
                {quotationForm.isAmendmentMode && quotationForm.amendmentNumber > 0 && (
                  <div className="features screen quotation form detail-item">
                    AMENDMENT REF NO : <span className="features screen quotation form non-editable">
                      REV {quotationForm.amendmentNumber} ({quotationData.quotationRef})
                    </span>
                  </div>
                )}
                <div className="features screen quotation form add-field-row">
                  <Controls
                    justify="start"
                    items={[{
                      text: '+ Add Field',
                      onClick: addCustomField,
                      colorScheme: 'lime-800',
                      width: '120px',
                      height: '28px',
                      font: 'sm',
                      type: 'submit',
                      cursor: 'pointer',
                      ...SHARED_BTN,
                    }]}
                  />
                </div>

              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="features screen quotation form details-divider" />

      <div className="features screen quotation form request-text">
        <RichField
          multiline
          className="features screen quotation form request-text-input"
          value={quotationData.requestText}
          onChange={quotationForm.handleRequestTextChange}
        />
      </div>

      <div className="features screen quotation form add-column-row">
        <Controls
          justify="end"
          gap="8px"
          items={[
            ...(!columns.some((c) => c.type === 'calculated') ? [{
              text: '+ Add Total Price',
              onClick: addTotalColumn,
              colorScheme: 'primary-800',
              width: '160px',
              height: '28px',
              font: 'sm',
              type: 'submit',
              cursor: 'pointer',
              ...SHARED_BTN,
            }] : []),
            ...(!showTotalRow ? [{
              text: '+ Add Total Row',
              onClick: restoreTotalRow,
              colorScheme: 'primary-800',
              width: '140px',
              height: '28px',
              font: 'sm',
              type: 'submit',
              cursor: 'pointer',
              ...SHARED_BTN,
            }] : []),
            {
              text: '+ Add Column',
              onClick: addColumn,
              colorScheme: 'lime-800',
              width: '140px',
              height: '28px',
              font: 'sm',
              type: 'submit',
              cursor: 'pointer',
              ...SHARED_BTN,
            },
          ]}
        />
      </div>
    </>
  );

  return (
    <div className="features screen quotation form page-container">
      <Controls
        justify="center"
        margin='0 0 20px 0'
        className="features screen quotation form save-controls"
        items={[
          ...(!quotationForm.isEditMode && !quotationForm.isAmendmentMode ? [{
            text: 'Import Quotation',
            onClick: quotationForm.openImport,
            colorScheme: 'warning-800',
            width: 'fit-content',
            ...SHARED_BTN,
          }] : []),
          ...(quotationForm.isDraftMode ? [{
            text: 'Save as Draft',
            onClick: quotationForm.saveQuotationDraft,
            colorScheme: 'info-800',
            width: 'fit-content',
            ...SHARED_BTN,
          }, {
            text: 'Discard Draft',
            onClick: quotationForm.discardQuotationDraft,
            colorScheme: 'error-800',
            width: 'fit-content',
            ...SHARED_BTN,
          }] : []),
          {
            text: 'Undo',
            onClick: undo,
            colorScheme: canUndo ? 'primary-700' : 'primary-900',
            type: canUndo ? 'submit' : 'disabled',
            width: 'fit-content',
            ...SHARED_BTN,
          },
          {
            text: 'Redo',
            onClick: redo,
            colorScheme: canRedo ? 'primary-700' : 'primary-900',
            type: canRedo ? 'submit' : 'disabled',
            width: 'fit-content',
            ...SHARED_BTN,
          },
          {
          text: quotationForm.isLoading
            ? (quotationForm.isAmendmentMode ? 'Processing Amendment...' : quotationForm.isEditMode ? 'Updating...' : 'Saving...')
            : (quotationForm.isAmendmentMode ? 'Save Amendment' : quotationForm.isEditMode ? 'Update' : 'Save'),
          onClick: quotationForm.saveQuotationData,
          colorScheme: quotationForm.isLoading ? 'success-1000' : 'success-800',
          width: 'fit-content',
          type: quotationForm.isLoading ? 'disabled' : 'submit',
          cursor: 'allowed',
          colorScheme: quotationForm.isLoading ? 'success-1000' : 'success-800',
          width: 'fit-content',
          type: quotationForm.isLoading ? 'disabled' : 'submit',
          cursor: 'allowed',
          ...SHARED_BTN,
          },
          ...(quotationForm.isAmendmentMode ? [{
            text: 'Save Amendment & Send for Approval',
            onClick: quotationForm.saveQuotationAndSend,
            colorScheme: quotationForm.isLoading ? 'warning-1000' : 'warning-800',
            width: 'fit-content',
            type: quotationForm.isLoading ? 'disabled' : 'submit',
            cursor: 'allowed',
            ...SHARED_BTN,
          }] : []),
        ]}
      />

      <A2PaginationEngine blocks={blocks} firstPageHeader={headerNode}>
        {(pages) => pages.map((pageBlocks, pageIndex) => (
          <A2Paper key={pageIndex} ref={pageIndex === 0 ? firstPageRef : undefined}>
            {pageIndex === 0 ? headerNode : <div className="features screen quotation form continuation-divider" />}
            {groupBlocksBySection(pageBlocks).map((group) => (
              <div key={`${group.section}-${group.blocks[0]?.key}`}>{renderGroup(group)}</div>
            ))}
          </A2Paper>
        ))}
      </A2PaginationEngine>

      {quotationForm.showDiscountPopup && (
        <div className="features screen quotation form discount-popup-overlay">
          <div className="features screen quotation form discount-popup" ref={quotationForm.discountPopupRef}>
            <div className="features screen quotation form discount-popup-header">
              <h4>Set Discount Amount</h4>
            </div>
            <div className="features screen quotation form discount-popup-content">
              <p>Subtotal: {quotationForm.subtotal.toFixed(2)} QR</p>
              <div className="features screen quotation form discount-input-group">
                <label htmlFor="quotation-discount-input">Discount Amount (QR):</label>
                <input
                  id="quotation-discount-input"
                  type="number"
                  value={quotationForm.discountInput}
                  onChange={quotationForm.handleDiscountInputChange}
                  placeholder="Enter discount amount"
                  min="0"
                  max={quotationForm.subtotal}
                  step="0.01"
                  autoFocus
                />
              </div>
              <p className="features screen quotation form discount-preview">
                Total after discount: {(quotationForm.subtotal - (parseFloat(quotationForm.discountInput) || 0)).toFixed(2)} QR
              </p>
            </div>
            <Controls
              justify="end"
              className="features screen quotation form discount-popup-actions"
              items={[
                { text: 'Apply', onClick: quotationForm.applyDiscount, colorScheme: 'lime-600', width: '100px', font: 'sm', type: quotationForm.isLoading ? 'disabled' : 'submit', cursor: 'allowed', ...SHARED_BTN },
                { text: 'Cancel', onClick: quotationForm.cancelDiscount, colorScheme: 'primary-700', width: '100px', font: 'sm', type: quotationForm.isLoading ? 'disabled' : 'submit', cursor: 'allowed', ...SHARED_BTN },
              ]}
            />
          </div>
        </div>
      )}
      {quotationForm.headerMenu && (
        <QuotationHeaderContextMenu
          menu={quotationForm.headerMenu}
          onMerge={quotationForm.mergeSelectedHeaders}
          onUnmerge={quotationForm.unmergeHeader}
        />
      )}
      {quotationForm.showImport && (
        <QuotationImportOverlay onClose={quotationForm.closeImport} onSelect={quotationForm.importQuotation} />
      )}
      {quotationForm.saveStatus && <div className="features screen quotation form save-status">{quotationForm.saveStatus}</div>}
    </div>
  );
}

export default QuotationForm;