
export enum VehicleType {
  AMBULANCE = 'รถพยาบาล',
  SUPPORT = 'รถสนับสนุนที่เกิดเหตุ',
  AREA = 'รถในเขต',
  FAST = 'เคลื่อนที่เร็ว',
  OTHER = 'อื่น ๆ'
}

export enum UserRole {
  VOLUNTEER = 'volunteer',
  CENTER = 'center'
}

export interface UserLocation {
  lat: number;
  lng: number;
  lastUpdated: number;
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  callSign: string;
  stationName: string;
  phone: string;
  emergencyPhone: string;
  role: UserRole;
  password?: string;
}

export interface AttendanceRecord {
  userId: string;
  userName: string;
  callSign: string;
  checkInTime: number;
  checkOutTime?: number;
  vehicleType?: VehicleType;
  location?: UserLocation;
  isOnline: boolean;
  isHelpingAssociation: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
}
