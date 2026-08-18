import { useState, useEffect, useCallback } from 'react';
import { supabase, VehicleWithRoute } from '@/lib/supabase';

export function useVehicles() {
  const [vehicles, setVehicles] = useState<VehicleWithRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVehicles = useCallback(async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('vehicles')
        .select(`
          *,
          routes (*)
        `)
        .eq('is_active', true);

      if (fetchError) throw fetchError;
      setVehicles(data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch vehicles');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  return { vehicles, loading, error, refetch: fetchVehicles };
}
