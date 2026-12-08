import { useEffect, useRef, useState } from 'react';
import { stripHtml } from '@/shared/components/widgets/input/richText';
import { fetchHireOrderItemSuggestions, searchEquipmentByRegNo } from '../api/hire.order.form.api';
import { EQUIPMENT_SUGGESTION_LIMIT, HIRE_ITEM_SUGGESTION_COLUMN_ID } from '../constants/hire.order.form.constant';
import {
  buildEquipmentInspectionSuggestions,
  isEquipmentTuvTemplate,
  isSuggestibleColumn,
} from '../helper/hire.order.suggestion.helper';

const SUGGESTION_SEARCH_DEBOUNCE_MS = 200;

const useHireOrderSuggestions = ({ columns }) => {
  const [activeCell, setActiveCell] = useState(null);
  const [historySuggestions, setHistorySuggestions] = useState([]);
  const [prioritySuggestions, setPrioritySuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const columnsRef = useRef(columns);
  const searchTermRef = useRef('');
  const activeColumnIdRef = useRef(null);
  const searchTimerRef = useRef(null);
  const searchRequestRef = useRef(0);
  columnsRef.current = columns;

  const resetResults = () => {
    setHistorySuggestions([]);
    setPrioritySuggestions([]);
    setHasMore(false);
    setIsSearching(false);
  };

  const runSearch = (columnId, value) => {
    clearTimeout(searchTimerRef.current);
    const term = stripHtml(value || '').trim();
    searchRequestRef.current += 1;
    const requestId = searchRequestRef.current;
    searchTermRef.current = term;
    activeColumnIdRef.current = columnId;
    setIsLoadingMore(false);

    if (!term) {
      resetResults();
      return;
    }

    setIsSearching(true);
    searchTimerRef.current = setTimeout(async () => {
      try {
        const shouldSearchEquipment =
          columnId === HIRE_ITEM_SUGGESTION_COLUMN_ID.DESCRIPTION && isEquipmentTuvTemplate(columnsRef.current);
        const [historyResponse, equipments] = await Promise.all([
          fetchHireOrderItemSuggestions({ column: columnId, search: term }),
          shouldSearchEquipment ? searchEquipmentByRegNo(term) : Promise.resolve([]),
        ]);
        if (requestId !== searchRequestRef.current) return;

        const matchedEquipments = equipments
          .filter((equipment) => String(equipment.regNo || '').toLowerCase().includes(term.toLowerCase()))
          .slice(0, EQUIPMENT_SUGGESTION_LIMIT);

        setPrioritySuggestions(
          matchedEquipments.flatMap((equipment) =>
            buildEquipmentInspectionSuggestions({ machine: equipment.machine, regNo: equipment.regNo })
          )
        );
        setHistorySuggestions(historyResponse.success ? historyResponse.data || [] : []);
        setHasMore(Boolean(historyResponse.hasMore));
      } catch (error) {
        console.error('[HireOrderSuggestions] runSearch error:', error);
        if (requestId === searchRequestRef.current) resetResults();
      } finally {
        if (requestId === searchRequestRef.current) setIsSearching(false);
      }
    }, SUGGESTION_SEARCH_DEBOUNCE_MS);
  };

  const loadMore = async () => {
    if (isSearching || isLoadingMore || !hasMore) return;
    const requestId = searchRequestRef.current;
    setIsLoadingMore(true);
    try {
      const response = await fetchHireOrderItemSuggestions({
        column: activeColumnIdRef.current,
        search: searchTermRef.current,
        offset: historySuggestions.length,
      });
      if (requestId === searchRequestRef.current && response.success) {
        setHistorySuggestions((previous) => [...previous, ...(response.data || [])]);
        setHasMore(Boolean(response.hasMore));
      }
    } catch (error) {
      console.error('[HireOrderSuggestions] loadMore error:', error);
      setHasMore(false);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const openSuggestions = (rowIndex, columnId, value) => {
    if (!isSuggestibleColumn(columnsRef.current, columnId)) return;
    setActiveCell({ rowIndex, columnId });
    runSearch(columnId, value);
  };

  const closeSuggestions = () => setActiveCell(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest?.('[data-suggestion-anchor]')) setActiveCell(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => () => clearTimeout(searchTimerRef.current), []);

  const suggestions = [
    ...prioritySuggestions.map((value) => ({ value, isPriority: true })),
    ...historySuggestions.map((entry) => ({ value: entry.value, isPriority: false })),
  ];

  return {
    activeCell,
    suggestions,
    isSearching,
    isLoadingMore,
    hasMore,
    loadMore,
    openSuggestions,
    closeSuggestions,
  };
};

export default useHireOrderSuggestions;