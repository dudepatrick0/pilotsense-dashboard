import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  AuthError,
} from "firebase/auth";
import { auth } from "./firebase";

export async function signIn(email: string, password: string) {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return { user: result.user, error: null };
  } catch (err) {
    const error = err as AuthError;
    return { user: null, error: mapAuthError(error.code) };
  }
}

export async function signOut() {
  await firebaseSignOut(auth);
}

function mapAuthError(code: string): string {
  switch (code) {
    case "auth/invalid-email":
      return "Invalid email address.";
    case "auth/user-disabled":
      return "This account has been disabled.";
    case "auth/user-not-found":
      return "No account found with this email.";
    case "auth/wrong-password":
      return "Incorrect password.";
    case "auth/too-many-requests":
      return "Too many failed attempts. Please try again later.";
    case "auth/invalid-credential":
      return "Invalid email or password.";
    default:
      return "An error occurred. Please try again.";
  }
}
