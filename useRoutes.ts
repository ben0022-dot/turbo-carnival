import { useState, useEffect, useCallback } from 'react';
import { supabase, Route } from '@/lib/supabase';

export function useRoutes() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRoutes = useCallback(async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('routes')
        .select('*')
        .order('route_number');

      if (fetchError) throw fetchError;
      setRoutes(data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch routes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  return { routes, loading, error, refetch: fetchRoutes };
}
