import * as React from 'react';

export function useToast(timeout = 3600) {
  const [toast, setToast] = React.useState(null);
  const notify = React.useCallback((message, title = 'Đã cập nhật') => {
    setToast({ message, title });
  }, []);

  React.useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), timeout);
    return () => window.clearTimeout(timer);
  }, [toast, timeout]);

  return { toast, notify };
}
