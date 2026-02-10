export interface FlatObject {
  id: number;
  lat: string;
  lng: string;
  url: string;
  source: string;
  source_type: string | null;
  source_name: string;
  adv_action: string | null;
  adv_action_name: string | null;
  type: string;
  type_name: string;
  type_info: string;
  home_project_name: string | null;
  is_adv_new: boolean;
  is_adv_liability: boolean;
  have_comments: boolean;
  is_reliable: boolean;
  is_auction: boolean;
  is_cadastr_pdf: boolean;
  is_comparable: boolean;
  have_images: boolean | null;
  have_facade: boolean;
  facade_image: string;
  facade_url: boolean | string;
  address: string;
  date: string;
  year: number;
  floor: string;
  rooms: number;
  area: string;
  area_total: string;
  land_area: string;
  apartment_area: string;
  price: string;
  price_square: string;
  price_square_land: string | null;
  price_square_inner: string;
  price_ha_land: string;
  seller_type: string;
  buyer_type: string;
  finishing_level: string | null;
  new_or_renovated: string;
  viewer_and_denominator: string;
  seller_agent: string | null;
  seller_company: string | null;
}

export interface FlatDataResponse {
  success: boolean;
  total: number;
  objects: FlatObject[];
  cols: Record<string, boolean>;
  sort: Record<string, string>;
  is_admin: boolean;
  page: number;
  per_page: number;
  last_page: number;
  permissions: {
    can_export: boolean;
    can_master_export: boolean;
    can_master_export_interested: boolean;
    can_pdf_export: boolean;
  };
}

export interface BuildingData {
  name: string;
  filename: string;
  objects: FlatObject[];
}

export interface ParsedFlat extends FlatObject {
  priceNum: number;
  pricePerSqmNum: number;
  areaNum: number;
  apartmentAreaNum: number;
  floorCurrent: number;
  floorTotal: number;
  dateObj: Date;
  building: string;
}

