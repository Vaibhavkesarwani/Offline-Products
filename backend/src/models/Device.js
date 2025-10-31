import mongoose from 'mongoose';

const DeviceSchema = new mongoose.Schema(
  {
    token: { type: String, unique: true, required: true },
    platform: { type: String, enum: ['ios', 'android', 'web', 'unknown'], default: 'unknown' },
    subscribedProductIds: { type: [String], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('Device', DeviceSchema);
