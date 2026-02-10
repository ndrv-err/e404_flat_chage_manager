import mongoose from 'mongoose';

const PresetSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    title: { type: String, default: null },
    description: { type: String, default: null },
    // Price breakdown
    propertyPrice: { type: Number, required: true },
    propertyValue: { type: Number, required: true },
    carSpaceValue: { type: Number, default: 0 },
    storageValue: { type: Number, default: 0 },
    // Loan parameters
    downPaymentPercent: { type: Number, required: true },
    loanTermYears: { type: Number, required: true },
    interestRate: { type: Number, required: true },
    altumEnabled: { type: Boolean, default: false },
    energoeffective: { type: Boolean, default: false },
    // Calculated values
    loanAmount: { type: Number, required: true },
    monthlyPayment: { type: Number, required: true },
    totalInterest: { type: Number, required: true },
    totalRepaid: { type: Number, required: true },
    ltvRatio: { type: Number, required: true },
    actualDownPayment: { type: Number, required: true },
    altumBenefit: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Preset', PresetSchema);

