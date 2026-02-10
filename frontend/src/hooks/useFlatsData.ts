import { useEffect, useCallback } from 'react';
import { useFlatsStore } from '../store/useFlatsStore';
import type { BuildingData, ParsedFlat, FlatObject } from '../types/flat';
import { parseFlatObject } from '../utils/formatters';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const useFlatsData = () => {
  const { setBuildings, setAllFlats, setLoading, setError, setSelectedBuildings, reloadTrigger } = useFlatsStore();

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/flats`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch flats: ${response.statusText}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to load flats');
      }

      const buildingsData: BuildingData[] = [];
      const allFlatsData: ParsedFlat[] = [];

      for (const building of data.buildings) {
        buildingsData.push({
          name: building.name,
          filename: building.filename,
          objects: building.objects,
        });

        const parsedFlats = building.objects.map((obj: FlatObject) =>
          parseFlatObject(obj, building.name)
        );
        allFlatsData.push(...parsedFlats);
      }

      // Sort buildings alphabetically
      buildingsData.sort((a, b) => a.name.localeCompare(b.name));

      // Sort flats by date descending
      allFlatsData.sort((a, b) => b.dateObj.getTime() - a.dateObj.getTime());

      setBuildings(buildingsData);
      setAllFlats(allFlatsData);

      // Select all buildings by default
      setSelectedBuildings(buildingsData.map((b) => b.name));
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [setBuildings, setAllFlats, setLoading, setError, setSelectedBuildings]);

  useEffect(() => {
    loadData();
  }, [loadData, reloadTrigger]);

  return { refetch: loadData };
};

export const reloadFlatsFromJson = async (): Promise<{ success: boolean; message: string }> => {
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
  
  const response = await fetch(`${API_URL}/api/flats/reload`, {
    method: 'POST',
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'Failed to reload flats');
  }

  return data;
};
