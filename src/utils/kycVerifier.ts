export interface KycVerificationStep {
  message: string;
  type: "info" | "success" | "error";
}

export const verifyPANWithSimulation = async (
  pan: string,
  onProgress: (step: KycVerificationStep) => void
): Promise<boolean> => {
  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  try {
    onProgress({ message: "Initializing connection with Income Tax NSDL secure gateway...", type: "info" });
    await delay(600);

    onProgress({ message: "SSL Handshake established. Verifying API credentials...", type: "info" });
    await delay(500);

    onProgress({ message: `Searching database records for PAN: ${pan.substring(0, 5)}****${pan.substring(9)}...`, type: "info" });
    await delay(700);

    // Simple test simulation logic: invalid if starts with XXX
    if (pan.startsWith("XXX")) {
      onProgress({ message: "Database search failed: Record deceased or blacklisted.", type: "error" });
      await delay(400);
      throw new Error("NSDL Record Validation Failure");
    }

    onProgress({ message: "PAN record successfully matched. Fetching applicant details...", type: "info" });
    await delay(500);

    onProgress({ message: "NSDL verification verification complete. Status: ACTIVE.", type: "success" });
    return true;
  } catch (err: any) {
    onProgress({ message: err.message || "Failed to verify PAN.", type: "error" });
    return false;
  }
};

export const verifyAadhaarWithSimulation = async (
  aadhaar: string,
  onProgress: (step: KycVerificationStep) => void
): Promise<boolean> => {
  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  try {
    onProgress({ message: "Establishing secure channel with UIDAI CIDR servers...", type: "info" });
    await delay(600);

    onProgress({ message: "Gateway handshake complete. Submitting verification block...", type: "info" });
    await delay(500);

    onProgress({ message: `Hashing biometric packet for Aadhaar ID: ****${aadhaar.substring(8)}...`, type: "info" });
    await delay(700);

    if (aadhaar.startsWith("1111") || aadhaar.startsWith("0000")) {
      onProgress({ message: "UIDAI Match Error: Demographics mismatch or invalid Aadhaar ID.", type: "error" });
      await delay(400);
      throw new Error("UIDAI Demographic Match Failure");
    }

    onProgress({ message: "Decrypting response packet from UIDAI central nodes...", type: "info" });
    await delay(500);

    onProgress({ message: "Aadhaar Identity verified successfully. Status: VERIFIED.", type: "success" });
    return true;
  } catch (err: any) {
    onProgress({ message: err.message || "Failed to verify Aadhaar.", type: "error" });
    return false;
  }
};
