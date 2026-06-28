import { useState, useCallback } from 'react';
import { ApiResponse } from '../types';
import { apiClient } from '../services/api';

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T>() {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const execute = useCallback(
    async (
      method: 'get' | 'post',
      endpoint: string,
      body?: unknown
    ): Promise<ApiResponse<T>> => {
      setState({ data: null, loading: true, error: null });

      const result =
        method === 'get'
          ? await apiClient.get<T>(endpoint)
          : await apiClient.post<T>(endpoint, body);

      if (result.success && result.data) {
        setState({ data: result.data, loading: false, error: null });
      } else {
        setState({
          data: null,
          loading: false,
          error: result.error || 'Unknown error',
        });
      }

      return result;
    },
    []
  );

  return { ...state, execute };
}
