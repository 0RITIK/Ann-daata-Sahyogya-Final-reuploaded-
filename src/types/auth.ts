export type UserType = 'BUYER_SELLER' | 'GOVERNMENT';

export interface User {
  id: string;
  name: string;
  mobileNumber?: string;
  email?: string;
  userType: UserType;
  department?: string;
  employeeId?: string;
  address?: string;
  village?: string;
  district?: string;
  state?: string;
  pincode?: string;
  profilePicture?: string;
  bio?: string;
  preferences?: {
    notifications: boolean;
    language: string;
    currency: string;
  };
  bankDetails?: {
    accountName: string;
    accountNumber: string;
    bankName: string;
    ifscCode: string;
    upiId: string;
  };
  businessName?: string;
  businessType?: string;
  gstin?: string;
  tradeLicense?: string;
  designation?: string;
  officeAddress?: string;
  officialId?: string;
}

export interface LoginCredentials {
  identifier: string;
  password: string;
  userType: UserType;
}

export interface SignupBuyerSeller {
  name: string;
  mobileNumber: string;
  password: string;
  userType: 'BUYER_SELLER';
}

export interface SignupGovernment {
  name: string;
  email: string;
  password: string;
  department: string;
  employeeId: string;
  userType: 'GOVERNMENT';
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: User;
  error?: string;
}
