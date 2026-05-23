import { z } from "zod";

// PAN Card Regex: 5 letters, 4 numbers, 1 letter (uppercase)
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

// Aadhaar Card Regex: 12 digits starting with 2-9
export const AADHAAR_REGEX = /^[2-9]{1}[0-9]{11}$/;
export const AADHAAR_SPACED_REGEX = /^[2-9]{1}[0-9]{3}\s[0-9]{4}\s[0-9]{4}$/;

// GSTIN Regex: 15 digits alphanumeric format
export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const personalInfoSchema = z.object({
  firstName: z.string().min(3, "First name must be at least 3 characters"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  dob: z.string().refine((val) => {
    const birthDate = new Date(val);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 18;
  }, "Applicant must be at least 18 years old"),
  gender: z.enum(["male", "female", "other", ""]).refine((val) => val !== "", "Please select your gender"),
});

export const kycSchema = z.object({
  pan: z.string().transform((val) => val.toUpperCase()).refine((val) => PAN_REGEX.test(val), "Invalid PAN Card format (e.g. ABCDE1234F)"),
  aadhaar: z.string().transform((val) => val.replace(/\s+/g, "")).refine((val) => AADHAAR_REGEX.test(val), "Aadhaar must be a 12-digit number"),
  panVerified: z.boolean().refine((val) => val === true, "Please verify your PAN card"),
  aadhaarVerified: z.boolean().refine((val) => val === true, "Please verify your Aadhaar card"),
});

export const addressSchema = z.object({
  addressLine1: z.string().min(5, "Address must be at least 5 characters"),
  addressLine2: z.string().optional(),
  pincode: z.string().regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian PIN code"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
});

export const employmentSchema = z.object({
  employmentType: z.enum(["salaried", "business", "self-employed", ""]).refine((val) => val !== "", "Please select an employment type"),
  // Optional parameters, conditional validation via superRefine
  companyName: z.string().optional(),
  monthlySalary: z.coerce.number().optional(),
  workEmail: z.string().optional(),
  businessName: z.string().optional(),
  gstNumber: z.string().optional(),
  annualTurnover: z.coerce.number().optional(),
  profession: z.string().optional(),
  monthlyIncome: z.coerce.number().optional(),
}).superRefine((data, ctx) => {
  if (data.employmentType === "salaried") {
    if (!data.companyName || data.companyName.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["companyName"],
        message: "Company name is required (min 2 characters)",
      });
    }
    if (!data.monthlySalary || data.monthlySalary <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["monthlySalary"],
        message: "Monthly salary must be greater than 0",
      });
    }
    if (!data.workEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.workEmail)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["workEmail"],
        message: "A valid corporate email is required",
      });
    }
  } else if (data.employmentType === "business") {
    if (!data.businessName || data.businessName.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["businessName"],
        message: "Business name is required (min 2 characters)",
      });
    }
    if (!data.gstNumber || !GSTIN_REGEX.test(data.gstNumber.toUpperCase())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["gstNumber"],
        message: "Invalid GSTIN format (e.g. 07AAAAA1111A1Z1)",
      });
    }
    if (!data.annualTurnover || data.annualTurnover <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["annualTurnover"],
        message: "Annual turnover must be greater than 0",
      });
    }
  } else if (data.employmentType === "self-employed") {
    if (!data.profession || data.profession.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["profession"],
        message: "Profession description is required",
      });
    }
    if (!data.monthlyIncome || data.monthlyIncome <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["monthlyIncome"],
        message: "Monthly income must be greater than 0",
      });
    }
  }
});

export const coApplicantSchema = z.object({
  hasCoApplicant: z.boolean(),
  name: z.string().optional(),
  relationship: z.string().optional(),
  monthlyIncome: z.coerce.number().optional(),
  mobile: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.hasCoApplicant) {
    if (!data.name || data.name.trim().length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["name"],
        message: "Co-applicant full name must be at least 3 characters",
      });
    }
    if (!data.relationship || data.relationship.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["relationship"],
        message: "Relationship is required",
      });
    }
    if (!data.monthlyIncome || data.monthlyIncome <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["monthlyIncome"],
        message: "Co-applicant income must be greater than 0",
      });
    }
    if (!data.mobile || !/^[6-9]\d{9}$/.test(data.mobile)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["mobile"],
        message: "Enter a valid 10-digit mobile number",
      });
    }
  }
});

export const documentsSchema = z.object({
  panCardUrl: z.string().url("Please upload your PAN card document"),
  aadhaarCardUrl: z.string().url("Please upload your Aadhaar card document"),
  incomeProofUrl: z.string().url("Please upload your income proof document"),
});
