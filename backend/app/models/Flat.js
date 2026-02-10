import mongoose from 'mongoose';

const FlatSchema = new mongoose.Schema(
  {
    flatId: { type: Number, required: true },
    lat: { type: String },
    lng: { type: String },
    url: { type: String },
    source: { type: String },
    source_type: { type: String, default: null },
    source_name: { type: String },
    adv_action: { type: String, default: null },
    adv_action_name: { type: String, default: null },
    type: { type: String },
    type_name: { type: String },
    type_info: { type: String },
    home_project_name: { type: String, default: null },
    is_adv_new: { type: Boolean, default: false },
    is_adv_liability: { type: Boolean, default: false },
    have_comments: { type: Boolean, default: false },
    is_reliable: { type: Boolean, default: true },
    is_auction: { type: Boolean, default: false },
    is_cadastr_pdf: { type: Boolean, default: false },
    is_comparable: { type: Boolean, default: false },
    have_images: { type: mongoose.Schema.Types.Mixed, default: null },
    have_facade: { type: Boolean, default: false },
    facade_image: { type: String },
    facade_url: { type: mongoose.Schema.Types.Mixed, default: false },
    address: { type: String },
    date: { type: String },
    year: { type: Number },
    floor: { type: String },
    rooms: { type: Number },
    area: { type: String },
    area_total: { type: String },
    land_area: { type: String },
    apartment_area: { type: String },
    price: { type: String },
    price_square: { type: String },
    price_square_land: { type: String, default: null },
    price_square_inner: { type: String },
    price_ha_land: { type: String },
    seller_type: { type: String },
    buyer_type: { type: String },
    finishing_level: { type: String, default: null },
    new_or_renovated: { type: String },
    viewer_and_denominator: { type: String },
    seller_agent: { type: String, default: null },
    seller_company: { type: String, default: null },
    building: { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

// Create compound index for unique flat per building
FlatSchema.index({ flatId: 1, building: 1 }, { unique: true });

export default mongoose.model('Flat', FlatSchema);

