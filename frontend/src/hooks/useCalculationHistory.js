import { useCallback, useEffect, useRef, useState } from 'react';
import { emiApi } from '../services/emiApi';

const PAGE_SIZE = 5;

export function useCalculationHistory() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const latestRequest = useRef(null);

  const load = useCallback(async (targetPage) => {
    latestRequest.current?.abort();
    const controller = new AbortController();
    latestRequest.current = controller;

    setIsLoading(true);
    setError(null);
    try {
      const data = await emiApi.getHistory({ page: targetPage, limit: PAGE_SIZE }, { signal: controller.signal });
      setItems(data.items);
      setPagination(data.pagination);
      setPage(targetPage);
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err.message);
    } finally {
      if (latestRequest.current === controller) setIsLoading(false);
    }
  }, []);

  useEffect(() => {

    load(1);
    return () => latestRequest.current?.abort();
  }, [load]);

  return {
    items,
    pagination,
    page,
    isLoading,
    error,
    refresh: () => load(1),
    goToPage: (target) => load(target),
  };
}
