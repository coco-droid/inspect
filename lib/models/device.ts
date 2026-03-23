// Plain interface — no longer a Mongoose model (using local Excel DB).
export interface IDevice {
  _id: string;
  tabId: string;
  isEnrolled: boolean;
  ownerName: string;
  ownerEmail: string;
  ownerClass: string;
  ownerPhone?: string;
  imei?: string;
  enrolledAt?: Date | string;
  createdAt: Date | string;
}
