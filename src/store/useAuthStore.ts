import { create } from "zustand";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
} from "firebase/auth";
import type { User as FirebaseUser } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import type { UserProfile } from "../types";

interface AuthState {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  initialized: boolean;
  error: string | null;
  
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => Promise<void>;
  initializeAuth: () => () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  loading: true,
  initialized: false,
  error: null,

  signIn: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Fetch user profile from Firestore
      const userDocRef = doc(db, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef);
      
      let profile: UserProfile | null = null;
      if (userDocSnap.exists()) {
        profile = userDocSnap.data() as UserProfile;
      } else {
        // Fallback or create if not present
        const role = email.toLowerCase().includes("admin") ? "admin" : "user";
        profile = {
          uid: user.uid,
          email: user.email || email,
          fullName: user.displayName || "Applicant",
          role,
          createdAt: new Date(),
        };
        await setDoc(userDocRef, profile);
      }
      
      set({ user, profile, loading: false });
    } catch (error: any) {
      set({ loading: false, error: error.message || "Failed to sign in" });
      throw error;
    }
  },

  signUp: async (email, password, fullName) => {
    set({ loading: true, error: null });
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      const role = email.toLowerCase().includes("admin") ? "admin" : "user";
      
      const profile: UserProfile = {
        uid: user.uid,
        email,
        fullName,
        role,
        createdAt: new Date(),
      };
      
      // Save profile to firestore
      await setDoc(doc(db, "users", user.uid), profile);
      
      set({ user, profile, loading: false });
    } catch (error: any) {
      set({ loading: false, error: error.message || "Failed to sign up" });
      throw error;
    }
  },

  logout: async () => {
    set({ loading: true });
    try {
      await signOut(auth);
      set({ user: null, profile: null, loading: false });
    } catch (error: any) {
      set({ loading: false, error: error.message || "Failed to logout" });
      throw error;
    }
  },

  initializeAuth: () => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDocRef = doc(db, "users", firebaseUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          
          let profile: UserProfile | null = null;
          if (userDocSnap.exists()) {
            profile = userDocSnap.data() as UserProfile;
          } else {
            const role = firebaseUser.email?.toLowerCase().includes("admin") ? "admin" : "user";
            profile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || "",
              fullName: firebaseUser.displayName || "Applicant",
              role,
              createdAt: new Date(),
            };
            await setDoc(userDocRef, profile);
          }
          
          set({ user: firebaseUser, profile, loading: false, initialized: true });
        } catch (err) {
          console.error("Error fetching profile on auth change:", err);
          set({ user: firebaseUser, loading: false, initialized: true });
        }
      } else {
        set({ user: null, profile: null, loading: false, initialized: true });
      }
    });

    return unsubscribe;
  }
}));
