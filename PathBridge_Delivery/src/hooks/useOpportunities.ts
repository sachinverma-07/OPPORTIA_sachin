import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Opportunity } from '../types/database';

export function useOpportunities(options?: { includeAllForAdmin?: boolean }) {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOpportunities = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError('Supabase is not configured. Add VITE_SUPABASE_PUBLISHABLE_KEY to .env.local.');
      return;
    }

    setLoading(true);
    setError(null);
    let query = supabase
      .from('opportunities')
      .select('*')
      .order('last_verified_at', { ascending: false });

    if (!options?.includeAllForAdmin) {
      query = query.eq('is_published', true).eq('verification_status', 'verified');
    }

    const { data, error: fetchErr } = await query;
    if (fetchErr) {
      setError(fetchErr.message);
      setOpportunities([]);
    } else {
      setOpportunities((data ?? []) as Opportunity[]);
    }
    setLoading(false);
  }, [options?.includeAllForAdmin]);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  return { opportunities, loading, error, refetch: fetchOpportunities };
}
