
export interface Ticket {
  id: string;
  userId: string;
  trainName: string;
  trainNumber: string;
  from: string;
  to: string;
  departureTime: Date;
  arrivalTime: Date;
  seat: string;
  originalPrice: number;
  purchaseDate: Date;
  isListed: boolean;
  resalePrice?: number;
  qrData: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  walletAddress: string;
  photoUrl?: string;
}
