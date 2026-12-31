// Turns an ISO timestamp into a friendly relative string like "5 min ago".
export const formatRelativeTime = (timestamp) => {
  if (!timestamp) return '';
  const diffSeconds = Math.round((Date.now() - new Date(timestamp).getTime()) / 1000);

  if (diffSeconds < 60) return 'just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)} min ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)} hr ago`;
  return new Date(timestamp).toLocaleDateString();
};
