import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ParsedFlat, BuildingData } from '../types/flat';

interface FlatsState {
  // Data
  buildings: BuildingData[];
  allFlats: ParsedFlat[];

  // Selections
  selectedBuildings: string[];

  // Filters
  filters: {
    rooms: number[];
    floors: number[];
    years: number[];
    priceMin: number | null;
    priceMax: number | null;
    areaMin: number | null;
    areaMax: number | null;
    dateFrom: Date | null;
    dateTo: Date | null;
  };

  // Loading state
  isLoading: boolean;
  error: string | null;

  // Reload trigger
  reloadTrigger: number;

  // Actions
  setBuildings: (buildings: BuildingData[]) => void;
  setAllFlats: (flats: ParsedFlat[]) => void;
  setSelectedBuildings: (buildings: string[]) => void;
  setFilter: <K extends keyof FlatsState['filters']>(key: K, value: FlatsState['filters'][K]) => void;
  resetFilters: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  triggerReload: () => void;
}

const initialFilters = {
  rooms: [],
  floors: [],
  years: [],
  priceMin: null,
  priceMax: null,
  areaMin: null,
  areaMax: null,
  dateFrom: null,
  dateTo: null,
};

export const useFlatsStore = create<FlatsState>()(
  persist(
    (set) => ({
      buildings: [],
      allFlats: [],
      selectedBuildings: [],
      filters: initialFilters,
      isLoading: false,
      error: null,
      reloadTrigger: 0,

      setBuildings: (buildings) => set({ buildings }),
      setAllFlats: (flats) => set({ allFlats: flats }),
      setSelectedBuildings: (buildings) => set({ selectedBuildings: buildings }),
      setFilter: (key, value) =>
        set((state) => ({
          filters: { ...state.filters, [key]: value },
        })),
      resetFilters: () => set({ filters: initialFilters }),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      triggerReload: () => set((state) => ({ reloadTrigger: state.reloadTrigger + 1 })),
    }),
    {
      name: 'flats-filters-storage',
      partialize: (state) => ({
        selectedBuildings: state.selectedBuildings,
        filters: state.filters,
      }),
      storage: {
        getItem: (name) => {
          const str = localStorage.getItem(name);
          if (!str) return null;
          const parsed = JSON.parse(str);
          // Restore Date objects from ISO strings
          if (parsed.state?.filters) {
            if (parsed.state.filters.dateFrom) {
              parsed.state.filters.dateFrom = new Date(parsed.state.filters.dateFrom);
            }
            if (parsed.state.filters.dateTo) {
              parsed.state.filters.dateTo = new Date(parsed.state.filters.dateTo);
            }
          }
          return parsed;
        },
        setItem: (name, value) => {
          localStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: (name) => {
          localStorage.removeItem(name);
        },
      },
    }
  )
);

// Selector for filtered flats
export const useFilteredFlats = () => {
  const { allFlats, selectedBuildings, filters } = useFlatsStore();

  return allFlats.filter((flat) => {
    // Building filter
    if (selectedBuildings.length > 0 && !selectedBuildings.includes(flat.building)) {
      return false;
    }

    // Rooms filter
    if (filters.rooms.length > 0 && !filters.rooms.includes(flat.rooms)) {
      return false;
    }

    // Floor filter
    if (filters.floors.length > 0 && !filters.floors.includes(flat.floorCurrent)) {
      return false;
    }

    // Year filter
    if (filters.years.length > 0 && !filters.years.includes(flat.year)) {
      return false;
    }

    // Price range filter
    if (filters.priceMin !== null && flat.priceNum < filters.priceMin) {
      return false;
    }
    if (filters.priceMax !== null && flat.priceNum > filters.priceMax) {
      return false;
    }

    // Area range filter
    if (filters.areaMin !== null && flat.areaNum < filters.areaMin) {
      return false;
    }
    if (filters.areaMax !== null && flat.areaNum > filters.areaMax) {
      return false;
    }

    // Date range filter
    if (filters.dateFrom !== null) {
      const fromDate = new Date(filters.dateFrom);
      fromDate.setHours(0, 0, 0, 0);
      if (flat.dateObj.getTime() < fromDate.getTime()) {
        return false;
      }
    }
    if (filters.dateTo !== null) {
      const toDate = new Date(filters.dateTo);
      toDate.setHours(23, 59, 59, 999);
      if (flat.dateObj.getTime() > toDate.getTime()) {
        return false;
      }
    }

    return true;
  });
};
