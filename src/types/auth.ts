export type UserType = 'BUYER_SELLER' | 'GOVERNMENT';

export interface User {
  id: string;
  name: string;
  userType: UserType;
  mobileNumber?: string;
  email?: string;
  department?: string;
  employeeId?: string;
  createdAt: string;
  lastLogin: string;
  verificationStatus: 'pending' | 'verified';
}

export interface LoginCredentials {
  identifier: string; // mobile number or email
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
  error?: string;
  token?: string;
  user?: User;
}
