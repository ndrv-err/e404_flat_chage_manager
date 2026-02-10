import { Router } from 'express';
import { getFlats, reloadFlats } from '../controllers/flatsController.js';
import { getEuriborRate, refreshEuriborRate, getSaleSettings, updateSaleSettings } from '../controllers/settingsController.js';
import { getPresets, createPreset, deletePreset } from '../controllers/presetController.js';

const router = Router();

// Get all flats from database
router.get('/flats', getFlats);

// Reload flats from JSON files
router.post('/flats/reload', reloadFlats);

// Settings - Euribor rate
router.get('/settings/euribor', getEuriborRate);
router.post('/settings/euribor/refresh', refreshEuriborRate);

// Settings - Sale settings
router.get('/settings/sale', getSaleSettings);
router.put('/settings/sale', updateSaleSettings);

// Presets
router.get('/presets', getPresets);
router.post('/presets', createPreset);
router.delete('/presets/:id', deletePreset);

export default router;

