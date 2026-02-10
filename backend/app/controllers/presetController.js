import Preset from '../models/Preset.js';

// Generate auto name for preset
function generatePresetName(propertyPrice, downPaymentPercent, loanTermYears) {
  const priceInK = propertyPrice >= 1000000 
    ? `${(propertyPrice / 1000000).toFixed(1)}M` 
    : `${Math.round(propertyPrice / 1000)}k`;
  return `${priceInK} - ${downPaymentPercent}% - ${loanTermYears}yr`;
}

// Get all presets
export const getPresets = async (req, res) => {
  try {
    const presets = await Preset.find().sort({ createdAt: -1 }).lean();
    
    res.json({
      success: true,
      presets,
      count: presets.length,
    });
  } catch (error) {
    console.error('Error fetching presets:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch presets',
      error: error.message || 'Unknown error',
    });
  }
};

// Create a new preset
export const createPreset = async (req, res) => {
  try {
    const {
      title,
      description,
      propertyPrice,
      propertyValue,
      carSpaceValue,
      storageValue,
      downPaymentPercent,
      loanTermYears,
      interestRate,
      altumEnabled,
      energoeffective,
      loanAmount,
      monthlyPayment,
      totalInterest,
      totalRepaid,
      ltvRatio,
      actualDownPayment,
      altumBenefit,
    } = req.body;

    // Validate required fields
    if (!propertyPrice || !downPaymentPercent || !loanTermYears || !interestRate) {
      res.status(400).json({
        success: false,
        message: 'Missing required fields: propertyPrice, downPaymentPercent, loanTermYears, interestRate',
      });
      return;
    }

    // Generate auto name
    const name = generatePresetName(propertyPrice, downPaymentPercent, loanTermYears);

    const preset = new Preset({
      name,
      title: title || null,
      description: description || null,
      propertyPrice,
      propertyValue: propertyValue || propertyPrice,
      carSpaceValue: carSpaceValue || 0,
      storageValue: storageValue || 0,
      downPaymentPercent,
      loanTermYears,
      interestRate,
      altumEnabled: altumEnabled || false,
      energoeffective: energoeffective || false,
      loanAmount,
      monthlyPayment,
      totalInterest,
      totalRepaid,
      ltvRatio,
      actualDownPayment,
      altumBenefit: altumBenefit || 0,
    });

    await preset.save();

    res.status(201).json({
      success: true,
      preset,
      message: 'Preset created successfully',
    });
  } catch (error) {
    console.error('Error creating preset:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create preset',
      error: error.message || 'Unknown error',
    });
  }
};

// Delete a preset by ID
export const deletePreset = async (req, res) => {
  try {
    const { id } = req.params;

    const preset = await Preset.findByIdAndDelete(id);

    if (!preset) {
      res.status(404).json({
        success: false,
        message: 'Preset not found',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Preset deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting preset:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete preset',
      error: error.message || 'Unknown error',
    });
  }
};

