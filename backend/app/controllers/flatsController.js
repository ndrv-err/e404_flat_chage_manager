import fs from 'fs/promises';
import path from 'path';
import Flat from '../models/Flat.js';

// JSON files to load
const JSON_FILES = [
  'mezezera6.json',
  'mezezera8.json',
  'ropazu12.json',
  'ropazu 14 k-1.json',
  'ropazu14b.json',
  'ropazu 14a.json',
  'ropazu16.json',
  'ropazu 16b.json',
  'ropazu 16a.json',
];

// Extract building name from filename
function extractBuildingName(filename) {
  const name = filename.replace('.json', '');
  // Capitalize and format nicely
  return name
    .split(/[\s-]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Get all flats from database
export const getFlats = async (req, res) => {
  try {
    const flats = await Flat.find().lean();

    // Group by building
    const buildingsMap = new Map();

    for (const flat of flats) {
      const building = flat.building;
      if (!buildingsMap.has(building)) {
        buildingsMap.set(building, []);
      }
      buildingsMap.get(building).push(flat);
    }

    const buildings = Array.from(buildingsMap.entries()).map(([name, objects]) => ({
      name,
      filename: `${name.toLowerCase().replace(/\s+/g, '')}.json`,
      objects: objects.map((f) => ({
        id: f.flatId,
        lat: f.lat,
        lng: f.lng,
        url: f.url,
        source: f.source,
        source_type: f.source_type,
        source_name: f.source_name,
        adv_action: f.adv_action,
        adv_action_name: f.adv_action_name,
        type: f.type,
        type_name: f.type_name,
        type_info: f.type_info,
        home_project_name: f.home_project_name,
        is_adv_new: f.is_adv_new,
        is_adv_liability: f.is_adv_liability,
        have_comments: f.have_comments,
        is_reliable: f.is_reliable,
        is_auction: f.is_auction,
        is_cadastr_pdf: f.is_cadastr_pdf,
        is_comparable: f.is_comparable,
        have_images: f.have_images,
        have_facade: f.have_facade,
        facade_image: f.facade_image,
        facade_url: f.facade_url,
        address: f.address,
        date: f.date,
        year: f.year,
        floor: f.floor,
        rooms: f.rooms,
        area: f.area,
        area_total: f.area_total,
        land_area: f.land_area,
        apartment_area: f.apartment_area,
        price: f.price,
        price_square: f.price_square,
        price_square_land: f.price_square_land,
        price_square_inner: f.price_square_inner,
        price_ha_land: f.price_ha_land,
        seller_type: f.seller_type,
        buyer_type: f.buyer_type,
        finishing_level: f.finishing_level,
        new_or_renovated: f.new_or_renovated,
        viewer_and_denominator: f.viewer_and_denominator,
        seller_agent: f.seller_agent,
        seller_company: f.seller_company,
      })),
    }));

    res.json({
      success: true,
      buildings,
      totalFlats: flats.length,
    });
  } catch (error) {
    console.error('Error fetching flats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch flats',
      error: error.message || 'Unknown error',
    });
  }
};

// Reload flats from JSON files
export const reloadFlats = async (req, res) => {
  try {
    const jsonDir = '/data/json';
    let totalLoaded = 0;
    const results = [];

    for (const filename of JSON_FILES) {
      try {
        const filePath = path.join(jsonDir, filename);
        const fileContent = await fs.readFile(filePath, 'utf-8');
        const data = JSON.parse(fileContent);

        if (!data.objects || !Array.isArray(data.objects)) {
          results.push({ filename, count: 0, error: 'No objects array found' });
          continue;
        }

        const buildingName = extractBuildingName(filename);

        // Delete existing flats for this building
        await Flat.deleteMany({ building: buildingName });

        // Insert new flats
        const flatsToInsert = data.objects.map((obj) => ({
          flatId: obj.id,
          lat: obj.lat,
          lng: obj.lng,
          url: obj.url,
          source: obj.source,
          source_type: obj.source_type,
          source_name: obj.source_name,
          adv_action: obj.adv_action,
          adv_action_name: obj.adv_action_name,
          type: obj.type,
          type_name: obj.type_name,
          type_info: obj.type_info,
          home_project_name: obj.home_project_name,
          is_adv_new: obj.is_adv_new,
          is_adv_liability: obj.is_adv_liability,
          have_comments: obj.have_comments,
          is_reliable: obj.is_reliable,
          is_auction: obj.is_auction,
          is_cadastr_pdf: obj.is_cadastr_pdf,
          is_comparable: obj.is_comparable,
          have_images: obj.have_images,
          have_facade: obj.have_facade,
          facade_image: obj.facade_image,
          facade_url: obj.facade_url,
          address: obj.address,
          date: obj.date,
          year: obj.year,
          floor: obj.floor,
          rooms: obj.rooms,
          area: obj.area,
          area_total: obj.area_total,
          land_area: obj.land_area,
          apartment_area: obj.apartment_area,
          price: obj.price,
          price_square: obj.price_square,
          price_square_land: obj.price_square_land,
          price_square_inner: obj.price_square_inner,
          price_ha_land: obj.price_ha_land,
          seller_type: obj.seller_type,
          buyer_type: obj.buyer_type,
          finishing_level: obj.finishing_level,
          new_or_renovated: obj.new_or_renovated,
          viewer_and_denominator: obj.viewer_and_denominator,
          seller_agent: obj.seller_agent,
          seller_company: obj.seller_company,
          building: buildingName,
        }));

        await Flat.insertMany(flatsToInsert);

        totalLoaded += flatsToInsert.length;
        results.push({ filename, count: flatsToInsert.length });
      } catch (error) {
        console.error(`Error loading ${filename}:`, error);
        results.push({
          filename,
          count: 0,
          error: error.message || 'Unknown error',
        });
      }
    }

    res.json({
      success: true,
      message: `Reloaded ${totalLoaded} flats from JSON files`,
      totalLoaded,
      results,
    });
  } catch (error) {
    console.error('Error reloading flats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reload flats',
      error: error.message || 'Unknown error',
    });
  }
};

