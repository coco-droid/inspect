// Plain interfaces — no longer a Mongoose model (using local Excel DB).
export type ComponentState = "bon" | "endommagé" | "absent";
export type OverallState = "bon" | "moyen" | "mauvais";

export interface ComponentCheck {
  state: ComponentState;
  notes: string;
}

export interface OptionalComponent {
  present: boolean;
  state: ComponentState;
  notes: string;
}

export interface IInspection {
  _id: string;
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
  createdAt: Date;
}
