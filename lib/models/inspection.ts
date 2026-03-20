import mongoose, { Schema, Document, Model } from "mongoose";

export type ComponentState = "bon" | "endommagé" | "absent";
export type OverallState = "bon" | "moyen" | "mauvais";

interface ComponentCheck {
  state: ComponentState;
  notes: string;
}

interface OptionalComponent {
  present: boolean;
  state: ComponentState;
  notes: string;
}

export interface IInspection extends Document {
  deviceTabId: string;
  inspectorName: string;
  inspectedAt: Date;
  screen: ComponentCheck;
  usbPort: ComponentCheck;
  buttons: ComponentCheck;
  battery: { level: string; state: ComponentState; notes: string };
  casing: ComponentCheck;
  charger: OptionalComponent;
  pouch: OptionalComponent;
  overallState: OverallState;
  globalNotes: string;
  images: string[];
}

const ComponentCheckSchema = new Schema<ComponentCheck>(
  {
    state: {
      type: String,
      enum: ["bon", "endommagé", "absent"],
      default: "bon",
    },
    notes: { type: String, default: "" },
  },
  { _id: false }
);

const OptionalComponentSchema = new Schema<OptionalComponent>(
  {
    present: { type: Boolean, default: true },
    state: {
      type: String,
      enum: ["bon", "endommagé", "absent"],
      default: "bon",
    },
    notes: { type: String, default: "" },
  },
  { _id: false }
);

const InspectionSchema = new Schema<IInspection>(
  {
    deviceTabId: { type: String, required: true, index: true },
    inspectorName: { type: String, required: true },
    inspectedAt: { type: Date, default: () => new Date() },
    screen: { type: ComponentCheckSchema, default: () => ({}) },
    usbPort: { type: ComponentCheckSchema, default: () => ({}) },
    buttons: { type: ComponentCheckSchema, default: () => ({}) },
    battery: {
      type: new Schema(
        {
          level: { type: String, default: "inconnu" },
          state: {
            type: String,
            enum: ["bon", "endommagé", "absent"],
            default: "bon",
          },
          notes: { type: String, default: "" },
        },
        { _id: false }
      ),
      default: () => ({}),
    },
    casing: { type: ComponentCheckSchema, default: () => ({}) },
    charger: { type: OptionalComponentSchema, default: () => ({}) },
    pouch: { type: OptionalComponentSchema, default: () => ({}) },
    overallState: {
      type: String,
      enum: ["bon", "moyen", "mauvais"],
      default: "bon",
    },
    globalNotes: { type: String, default: "" },
    images: [{ type: String }],
  },
  { timestamps: true }
);

const Inspection: Model<IInspection> =
  mongoose.models.Inspection ??
  mongoose.model<IInspection>("Inspection", InspectionSchema);

export default Inspection;
