import mongoose from 'mongoose';

const SettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: Number, required: true },
    lastUpdated: { type: Date, required: true },
    source: { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Settings', SettingsSchema);

