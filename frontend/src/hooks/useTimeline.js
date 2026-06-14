import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { timelineApi } from '../services/api';

const PAGE_SIZE = 100;

export function useTimeline() {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageFromUrl = parseInt(searchParams.get('page') || '1', 10);
  const yearFromUrl = searchParams.get('year') ? parseInt(searchParams.get('year'), 10) : null;

  const [items, setItems] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTimeline = useCallback(async (pageNum, selectedYear) => {
    try {
      setLoading(true);
      const response = await timelineApi.getTimeline(pageNum, PAGE_SIZE, selectedYear);
      const data = response.data;
      
      setItems(data.items);
      setTotalPages(data.totalPages);
      setTotalItems(data.totalItems);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch timeline');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on mount and when URL params change
  useEffect(() => {
    fetchTimeline(pageFromUrl, yearFromUrl);
  }, [pageFromUrl, yearFromUrl, fetchTimeline]);

  const goToPage = useCallback((pageNum) => {
    const params = {};
    if (yearFromUrl) params.year = yearFromUrl;
    params.page = String(pageNum);
    setSearchParams(params);
  }, [yearFromUrl, setSearchParams]);

  const changeYear = useCallback((newYear) => {
    const params = {};
    if (newYear) params.year = String(newYear);
    params.page = '1';
    setSearchParams(params);
  }, [setSearchParams]);

  return {
    items, loading, error,
    page: pageFromUrl, totalPages, totalItems,
    goToPage, year: yearFromUrl, changeYear,
  };
}

export function useCreatorDetail(id) {
  const [creator, setCreator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCreator = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const response = await timelineApi.getCreatorDetail(id);
      setCreator(response.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch creator details');
      setCreator(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCreator();
  }, [fetchCreator]);

  return { creator, loading, error, refetch: fetchCreator };
}
