export const countUnreadInRow = (row) => {
  if (row.rowKind !== 'item') return 0;
  return row.item.isRead && row.item.unseenReplyCount === 0 ? 0 : 1;
};

export const countPendingInRows = (rows) =>
  rows.reduce(
    (totals, row) => {
      if (row.rowKind !== 'item') return totals;
      return {
        alertCount: totals.alertCount + (row.item.isRead ? 0 : 1),
        replyCount: totals.replyCount + row.item.unseenReplyCount,
      };
    },
    { alertCount: 0, replyCount: 0 }
  );