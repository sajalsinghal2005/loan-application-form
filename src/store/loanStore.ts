import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { 
  PersonalInfo, 
  KYCDetails, 
  AddressDetails, 
  EmploymentDetails, 
  CoApplicantDetails, 
  DocumentDetails, 
  LoanApplication
} from "../types";

interface LoanStoreState {
  applicationId: string | null;
  loanType: "Personal Loan" | "Home Loan" | "Business Loan" | "";
  personalInfo: PersonalInfo;
  kyc: KYCDetails;
  address: AddressDetails;
  employment: EmploymentDetails;
  coApplicant: CoApplicantDetails;
  documents: DocumentDetails;
  currentStep: number;
  completedSteps: number[];

  // Actions
  setApplicationId: (id: string | null) => void;
  setLoanType: (type: "Personal Loan" | "Home Loan" | "Business Loan" | "") => void;
  setPersonalInfo: (data: PersonalInfo) => void;
  setKyc: (data: KYCDetails) => void;
  setAddress: (data: AddressDetails) => void;
  setEmployment: (data: EmploymentDetails) => void;
  setCoApplicant: (data: CoApplicantDetails) => void;
  setDocuments: (data: DocumentDetails) => void;
  setCurrentStep: (step: number) => void;
  markStepComplete: (step: number) => void;
  markStepIncomplete: (step: number) => void;
  loadApplication: (application: Partial<LoanApplication>) => void;
  resetStore: () => void;
}

const initialPersonalInfo: PersonalInfo = {
  firstName: "",
  lastName: "",
  email: "",
  mobile: "",
  dob: "",
  gender: "",
};

const initialKyc: KYCDetails = {
  pan: "",
  aadhaar: "",
  panVerified: false,
  aadhaarVerified: false,
};

const initialAddress: AddressDetails = {
  addressLine1: "",
  addressLine2: "",
  pincode: "",
  city: "",
  state: "",
};

const initialEmployment: EmploymentDetails = {
  employmentType: "",
  companyName: "",
  monthlySalary: undefined,
  workEmail: "",
  businessName: "",
  gstNumber: "",
  annualTurnover: undefined,
  profession: "",
  monthlyIncome: undefined,
};

const initialCoApplicant: CoApplicantDetails = {
  hasCoApplicant: false,
  name: "",
  relationship: "",
  monthlyIncome: undefined,
  mobile: "",
};

const initialDocuments: DocumentDetails = {
  panCardUrl: "",
  aadhaarCardUrl: "",
  incomeProofUrl: "",
};

export const useLoanStore = create<LoanStoreState>()(
  persist(
    (set) => ({
      applicationId: null,
      loanType: "",
      personalInfo: initialPersonalInfo,
      kyc: initialKyc,
      address: initialAddress,
      employment: initialEmployment,
      coApplicant: initialCoApplicant,
      documents: initialDocuments,
      currentStep: 1,
      completedSteps: [],

      setApplicationId: (id) => set({ applicationId: id }),
      
      setLoanType: (type) => set({ loanType: type }),
      
      setPersonalInfo: (data) => set({ personalInfo: data }),
      
      setKyc: (data) => set({ kyc: data }),
      
      setAddress: (data) => set({ address: data }),
      
      setEmployment: (data) => set({ employment: data }),
      
      setCoApplicant: (data) => set({ coApplicant: data }),
      
      setDocuments: (data) => set({ documents: data }),
      
      setCurrentStep: (step) => set({ currentStep: step }),
      
      markStepComplete: (step) => 
        set((state) => ({
          completedSteps: state.completedSteps.includes(step)
            ? state.completedSteps
            : [...state.completedSteps, step]
        })),
        
      markStepIncomplete: (step) =>
        set((state) => ({
          completedSteps: state.completedSteps.filter((s) => s !== step)
        })),

      loadApplication: (app) => set({
        applicationId: app.id || null,
        loanType: app.loanType || "",
        personalInfo: { ...initialPersonalInfo, ...app.personalInfo },
        kyc: { ...initialKyc, ...app.kyc },
        address: { ...initialAddress, ...app.address },
        employment: { ...initialEmployment, ...app.employment },
        coApplicant: { ...initialCoApplicant, ...app.coApplicant },
        documents: { ...initialDocuments, ...app.documents },
        currentStep: app.step || 1,
        completedSteps: Array.from({ length: app.step ? app.step - 1 : 0 }, (_, i) => i + 1),
      }),
      
      resetStore: () => set({
        applicationId: null,
        loanType: "",
        personalInfo: initialPersonalInfo,
        kyc: initialKyc,
        address: initialAddress,
        employment: initialEmployment,
        coApplicant: initialCoApplicant,
        documents: initialDocuments,
        currentStep: 1,
        completedSteps: [],
      }),
    }),
    {
      name: "loan-application-draft", // localStorage key
    }
  )
);