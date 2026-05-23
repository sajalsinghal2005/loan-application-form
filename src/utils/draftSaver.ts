import { doc, setDoc, collection } from "firebase/firestore";
import { db } from "../firebase";

export const saveDraftToFirestore = async (userId: string, storeState: any) => {
  if (!userId) return;

  let appId = storeState.applicationId;
  const isNew = !appId;

  if (isNew) {
    try {
      // Synchronously generate a new Firestore document ID offline
      const colRef = collection(db, "loanApplications");
      const newDocRef = doc(colRef);
      appId = newDocRef.id;
      
      // Instantly sync the pre-allocated ID to Zustand store
      if (typeof storeState.setApplicationId === "function") {
        storeState.setApplicationId(appId);
      }
      console.log("Synchronously pre-allocated Application ID:", appId);
    } catch (e) {
      console.error("Failed to pre-allocate Firestore document ID:", e);
    }
  }

  const appData = {
    id: appId,
    userId,
    loanType: storeState.loanType,
    personalInfo: storeState.personalInfo,
    kyc: storeState.kyc,
    address: storeState.address,
    employment: storeState.employment,
    coApplicant: storeState.coApplicant,
    documents: storeState.documents,
    status: storeState.status || "draft",
    step: storeState.currentStep,
    updatedAt: new Date(),
  };

  // Perform Firestore write in the background asynchronously
  const performBackgroundWrite = async () => {
    if (!appId) return;
    try {
      const docRef = doc(db, "loanApplications", appId);
      if (isNew) {
        await setDoc(docRef, {
          ...appData,
          createdAt: new Date(),
        });
        console.log("Firestore draft successfully created in background:", appId);
      } else {
        await setDoc(docRef, appData, { merge: true });
        console.log("Firestore draft successfully updated in background:", appId);
      }
    } catch (error) {
      console.error("Failed to save draft to Firestore in background:", error);
    }
  };

  // Execute background sync write without awaiting it
  performBackgroundWrite();
};

