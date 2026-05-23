interface PincodeResult {
  city: string;
  state: string;
}

// Local offline dictionary for instant and CORS-free resolution of standard test PIN codes
const LOCAL_PINCODES: Record<string, PincodeResult> = {
  "302017": { city: "Jaipur", state: "Rajasthan" },
  "110001": { city: "New Delhi", state: "Delhi" },
  "400001": { city: "Mumbai", state: "Maharashtra" },
  "560001": { city: "Bengaluru", state: "Karnataka" },
  "600001": { city: "Chennai", state: "Tamil Nadu" },
  "700001": { city: "Kolkata", state: "West Bengal" },
  "302001": { city: "Jaipur", state: "Rajasthan" },
  "302015": { city: "Jaipur", state: "Rajasthan" },
  "302020": { city: "Jaipur", state: "Rajasthan" },
  "304001": { city: "Tonk", state: "Rajasthan" },
  "321001": { city: "Bharatpur", state: "Rajasthan" },
};

export const fetchCityStateFromPincode = async (pincode: string): Promise<PincodeResult> => {
  if (!/^[1-9][0-9]{5}$/.test(pincode)) {
    throw new Error("Invalid pincode format");
  }

  // 1. Instant offline check
  if (LOCAL_PINCODES[pincode]) {
    console.log("Resolved pincode instantly from local cache:", pincode);
    return LOCAL_PINCODES[pincode];
  }

  // 2. Online fetch fallback
  try {
    const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
    if (!response.ok) {
      throw new Error("Failed to contact postal service");
    }

    const data = await response.json();
    if (!data || data.length === 0) {
      throw new Error("No response received");
    }

    const result = data[0];
    if (result.Status === "Error") {
      throw new Error(result.Message || "Invalid PIN code");
    }

    if (result.Status === "Success" && result.PostOffice && result.PostOffice.length > 0) {
      const office = result.PostOffice[0];
      return {
        city: office.District,
        state: office.State,
      };
    }

    throw new Error("PIN code details not found");
  } catch (error: any) {
    console.error("Pincode API Error:", error);
    throw new Error(error.message || "Network error fetching pincode details");
  }
};
