export const filterSummaryRows = (rows, searchTerm) => {
  const term = searchTerm.trim().toLowerCase();
  if (!term) return rows;
  return rows.filter((row) =>
    [row.title, row.event?.text, row.event?.actor?.name].some((value) => value?.toLowerCase().includes(term))
  );
};