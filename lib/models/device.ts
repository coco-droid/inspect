import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDevice extends Document {
  tabId: string;
  isEnrolled: boolean;
  ownerName: string;
  ownerEmail: string;
  ownerClass: string;
  enrolledAt?: Date;
  createdAt: Date;
}

const DeviceSchema = new Schema<IDevice>(
  {
    tabId: {
      type: String,
      required: true,
      unique: true,
      match: /^TAB-[A-Z0-9]{6}$/,
    },
    isEnrolled: { type: Boolean, default: false },
    ownerName: { type: String, default: "" },
    ownerEmail: { type: String, default: "" },
    ownerClass: { type: String, default: "" },
    enrolledAt: { type: Date },
  },
  { timestamps: true }
);

DeviceSchema.index({ ownerEmail: 1 });
DeviceSchema.index({ ownerClass: 1 });

const Device: Model<IDevice> =
  mongoose.models.Device ?? mongoose.model<IDevice>("Device", DeviceSchema);

export default Device;
