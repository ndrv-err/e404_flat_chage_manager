import type { FlatObject, ParsedFlat } from '../types/flat';

export const parsePrice = (price: string): number => {
  if (!price) return 0;
  return parseInt(price.replace(/\s/g, ''), 10) || 0;
};

export const parseFloor = (floor: string): { current: number; total: number } => {
  if (!floor) return { current: 0, total: 0 };
  const parts = floor.split('/');
  return {
    current: parseInt(parts[0], 10) || 0,
    total: parseInt(parts[1], 10) || 0,
  };
};

export const parseDate = (dateStr: string): Date => {
  if (!dateStr) return new Date();
  const [day, month, year] = dateStr.split('/').map(Number);
  return new Date(year, month - 1, day);
};

export const parseArea = (area: string): number => {
  if (!area) return 0;
  return parseFloat(area.replace(',', '.')) || 0;
};

export const formatPrice = (price: number): string => {
  return price.toLocaleString('lv-LV').replace(/,/g, ' ');
};

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('lv-LV');
};

export const extractBuildingName = (filename: string): string => {
  // Remove .json extension and format nicely
  const name = filename.replace('.json', '');
  // Convert camelCase/kebab to readable format
  return name
    .replace(/([a-z])(\d)/g, '$1 $2')  // mezezera6 -> mezezera 6
    .replace(/(\d)([a-z])/g, '$1 $2')  // 14a -> 14 a
    .replace(/-/g, ' ')                 // k-1 -> k 1
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const parseFlatObject = (obj: FlatObject, building: string): ParsedFlat => {
  const floor = parseFloor(obj.floor);
  return {
    ...obj,
    priceNum: parsePrice(obj.price),
    pricePerSqmNum: parsePrice(obj.price_square),
    areaNum: parseArea(obj.area),
    apartmentAreaNum: parseArea(obj.apartment_area),
    floorCurrent: floor.current,
    floorTotal: floor.total,
    dateObj: parseDate(obj.date),
    building,
  };
};

