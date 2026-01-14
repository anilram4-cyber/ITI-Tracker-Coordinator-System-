
export enum UserRole {
  ADMIN = 'admin',
  PRINCIPAL = 'principal',
  COORDINATOR = 'coordinator'
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  secretQuestion?: string;
  secretAnswer?: string;
  mobile: string;
  role: UserRole;
  itiCode: string;
  itiName: string;
  tradeCode?: string;
  tradeName?: string;
  status: 'Active' | 'Inactive';
  lastLogin?: string;
}

export interface SyncLog {
  id: string;
  userName: string;
  userEmail: string;
  itiName: string;
  timestamp: string;
  traineeCount: number;
  instructorCount: number;
  status: 'SUCCESS' | 'FAILED';
  actionType: 'MASTER_SYNC' | 'LOCAL_BACKUP' | 'REPORT_EXPORT';
}

// Added missing Trade interface
export interface Trade {
  code: string;
  name: string;
  duration: string;
  aliases?: string[];
}

export interface Trainee {
  id: string;
  srNo: string;
  itiCode: string;
  itiName: string;
  district: string;
  rollNo: string;
  traineeName: string;
  tradeName: string;
  tradeCode: string;
  courseDuration: string;
  sessionYear: string;
  mobileNo: string;
  email: string;
  result: 'Pass' | 'Fail' | 'NA';
  apprenticeship: 'Yes' | 'No' | 'NA';
  employment: 'Yes' | 'No' | 'NA';
  selfEmployment: 'Yes' | 'No' | 'NA';
  higherEducation: 'Yes' | 'No' | 'NA';
  eligibleForApprenticeship: 'Yes' | 'No' | 'NA';
  verificationStatus: 'PENDING' | 'UNDER_VERIFICATION' | 'VERIFIED';
  verificationDocType?: string;
  docVerified?: boolean;
  approvalDate?: string;
}

export interface Instructor {
  id: string;
  srNo: string;
  itiName: string;
  itiCode: string;
  tradeName: string;
  tradeCode: string;
  employeeName: string;
  employeeId: string;
  contactNumber: string;
  emailId: string;
  joiningDate: string;
  relievingDate?: string;
  status: 'ACTIVE' | 'INACTIVE';
}
