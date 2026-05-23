export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  role: "user" | "admin";
  createdAt: Date | any;
}

export type LoanStatus = "draft" | "submitted" | "under_review" | "approved" | "rejected";

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  dob: string;
  gender: "male" | "female" | "other" | "";
}

export interface KYCDetails {
  pan: string;
  aadhaar: string;
  panVerified: boolean;
  aadhaarVerified: boolean;
}

export interface AddressDetails {
  addressLine1: string;
  addressLine2?: string;
  pincode: string;
  city: string;
  state: string;
}

export interface EmploymentDetails {
  employmentType: "salaried" | "business" | "self-employed" | "";
  // Salaried fields
  companyName?: string;
  monthlySalary?: number;
  workEmail?: string;
  // Business fields
  businessName?: string;
  gstNumber?: string;
  annualTurnover?: number;
  // Self-Employed fields
  profession?: string;
  monthlyIncome?: number;
}

export interface CoApplicantDetails {
  hasCoApplicant: boolean;
  name?: string;
  relationship?: string;
  monthlyIncome?: number;
  mobile?: string;
}

export interface DocumentDetails {
  panCardUrl?: string;
  aadhaarCardUrl?: string;
  incomeProofUrl?: string;
}

export interface LoanApplication {
  id: string;
  userId: string;
  loanType: "Personal Loan" | "Home Loan" | "Business Loan" | "";
  personalInfo: PersonalInfo;
  kyc: KYCDetails;
  address: AddressDetails;
  employment: EmploymentDetails;
  coApplicant: CoApplicantDetails;
  documents: DocumentDetails;
  status: LoanStatus;
  step: number; // Last completed or active step (1 to 9)
  approvedAmount?: number;
  interestRate?: number;
  tenure?: number; // In months
  remarks?: string;
  createdAt: any;
  updatedAt: any;
}

export interface ApplicationStatusHistory {
  id: string;
  applicationId: string;
  status: LoanStatus;
  changedBy: string;
  remarks: string;
  timestamp: any;
}
