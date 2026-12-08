import {
  EQUIPMENT_TUV_TPC_MARKER_COLUMN_ID,
  HIRE_ITEM_SUGGESTION_COLUMN_ID,
  SERIAL_NUMBER_PLACEHOLDER,
} from '../constants/hire.order.form.constant';

export const isEquipmentTuvTemplate = (columns) =>
  columns.some((column) => column.id === EQUIPMENT_TUV_TPC_MARKER_COLUMN_ID);

export const isSuggestibleColumn = (columns, columnId) => {
  if (columnId === HIRE_ITEM_SUGGESTION_COLUMN_ID.DESCRIPTION) return true;
  if (columnId === HIRE_ITEM_SUGGESTION_COLUMN_ID.OPERATOR) return true;
  if (columnId === HIRE_ITEM_SUGGESTION_COLUMN_ID.LOCATION) {
    return columns.some((column) => column.id === HIRE_ITEM_SUGGESTION_COLUMN_ID.OPERATOR);
  }
  return false;
};

export const buildEquipmentInspectionSuggestions = ({ machine, regNo }) => [
  `Inspection and Certification of ${machine} Reg No. ${regNo}`,
  `Inspection and Certification of ${machine} Reg No. ${regNo} as per QP std`,
  `Inspection and Certification of Wire Rope Sling (${SERIAL_NUMBER_PLACEHOLDER}) ${machine} Reg No. ${regNo}`,
  `Inspection and Certification of Bow Shackle (${SERIAL_NUMBER_PLACEHOLDER}) ${machine} Reg No. ${regNo}`,
];