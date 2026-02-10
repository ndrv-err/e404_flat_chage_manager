import Settings from '../models/Settings.js';

const EURIBOR_URL = 'https://www.euribor-rates.eu/en/';
const EURIBOR_KEY = 'euribor_6_month';
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

// Fetch Euribor 6-month rate from the website
async function scrapeEuriborRate() {
  const response = await fetch(EURIBOR_URL);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch Euribor page: ${response.statusText}`);
  }
  
  const html = await response.text();
  
  // Parse HTML to find Euribor 6 months rate
  const regex = /Euribor 6 months<\/a><\/td><td[^>]*>(\d+\.?\d*)\s*%/i;
  const match = html.match(regex);
  
  if (!match || !match[1]) {
    throw new Error('Could not parse Euribor 6-month rate from page');
  }
  
  const rate = parseFloat(match[1]);
  
  if (isNaN(rate)) {
    throw new Error('Parsed Euribor rate is not a valid number');
  }
  
  return rate;
}

// Get Euribor rate (from cache or fresh)
export const getEuriborRate = async (req, res) => {
  try {
    // Check for cached rate
    const cached = await Settings.findOne({ key: EURIBOR_KEY });
    
    if (cached) {
      const cacheAge = Date.now() - cached.lastUpdated.getTime();
      
      // Return cached if still valid
      if (cacheAge < CACHE_DURATION_MS) {
        res.json({
          success: true,
          rate: cached.value,
          lastUpdated: cached.lastUpdated,
          source: cached.source,
          cached: true,
        });
        return;
      }
    }
    
    // Fetch fresh rate
    const rate = await scrapeEuriborRate();
    const now = new Date();
    
    // Upsert the setting
    await Settings.findOneAndUpdate(
      { key: EURIBOR_KEY },
      {
        key: EURIBOR_KEY,
        value: rate,
        lastUpdated: now,
        source: EURIBOR_URL,
      },
      { upsert: true, new: true }
    );
    
    res.json({
      success: true,
      rate,
      lastUpdated: now,
      source: EURIBOR_URL,
      cached: false,
    });
  } catch (error) {
    console.error('Error getting Euribor rate:', error);
    
    // Try to return cached rate even if expired
    const cached = await Settings.findOne({ key: EURIBOR_KEY });
    if (cached) {
      res.json({
        success: true,
        rate: cached.value,
        lastUpdated: cached.lastUpdated,
        source: cached.source,
        cached: true,
        warning: 'Using cached rate due to fetch error',
      });
      return;
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to get Euribor rate',
      error: error.message || 'Unknown error',
    });
  }
};

// Force refresh Euribor rate
export const refreshEuriborRate = async (req, res) => {
  try {
    const rate = await scrapeEuriborRate();
    const now = new Date();
    
    // Upsert the setting
    await Settings.findOneAndUpdate(
      { key: EURIBOR_KEY },
      {
        key: EURIBOR_KEY,
        value: rate,
        lastUpdated: now,
        source: EURIBOR_URL,
      },
      { upsert: true, new: true }
    );
    
    res.json({
      success: true,
      rate,
      lastUpdated: now,
      source: EURIBOR_URL,
      message: 'Euribor rate refreshed successfully',
    });
  } catch (error) {
    console.error('Error refreshing Euribor rate:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to refresh Euribor rate',
      error: error.message || 'Unknown error',
    });
  }
};

// Sale settings keys
const SALE_SETTINGS_KEYS = [
  'sale_price_1',
  'sale_price_2',
  'realtor_commission_percent',
  'existing_loan_amount',
];

// Get all sale-related settings
export const getSaleSettings = async (req, res) => {
  try {
    const settings = await Settings.find({ key: { $in: SALE_SETTINGS_KEYS } });
    
    // Convert to object format
    const saleSettings = {};
    for (const setting of settings) {
      saleSettings[setting.key] = {
        value: setting.value,
        lastUpdated: setting.lastUpdated,
      };
    }
    
    res.json({
      success: true,
      settings: saleSettings,
    });
  } catch (error) {
    console.error('Error getting sale settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get sale settings',
      error: error.message || 'Unknown error',
    });
  }
};

// Update sale settings
export const updateSaleSettings = async (req, res) => {
  try {
    const { salePrice1, salePrice2, realtorCommissionPercent, existingLoanAmount } = req.body;
    const now = new Date();
    
    const updates = [];
    
    if (salePrice1 !== undefined) {
      updates.push(
        Settings.findOneAndUpdate(
          { key: 'sale_price_1' },
          { key: 'sale_price_1', value: salePrice1, lastUpdated: now, source: 'user' },
          { upsert: true, new: true }
        )
      );
    }
    
    if (salePrice2 !== undefined) {
      updates.push(
        Settings.findOneAndUpdate(
          { key: 'sale_price_2' },
          { key: 'sale_price_2', value: salePrice2, lastUpdated: now, source: 'user' },
          { upsert: true, new: true }
        )
      );
    }
    
    if (realtorCommissionPercent !== undefined) {
      updates.push(
        Settings.findOneAndUpdate(
          { key: 'realtor_commission_percent' },
          { key: 'realtor_commission_percent', value: realtorCommissionPercent, lastUpdated: now, source: 'user' },
          { upsert: true, new: true }
        )
      );
    }
    
    if (existingLoanAmount !== undefined) {
      updates.push(
        Settings.findOneAndUpdate(
          { key: 'existing_loan_amount' },
          { key: 'existing_loan_amount', value: existingLoanAmount, lastUpdated: now, source: 'user' },
          { upsert: true, new: true }
        )
      );
    }
    
    await Promise.all(updates);
    
    // Return updated settings
    const settings = await Settings.find({ key: { $in: SALE_SETTINGS_KEYS } });
    const saleSettings = {};
    for (const setting of settings) {
      saleSettings[setting.key] = {
        value: setting.value,
        lastUpdated: setting.lastUpdated,
      };
    }
    
    res.json({
      success: true,
      settings: saleSettings,
      message: 'Sale settings updated successfully',
    });
  } catch (error) {
    console.error('Error updating sale settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update sale settings',
      error: error.message || 'Unknown error',
    });
  }
};

