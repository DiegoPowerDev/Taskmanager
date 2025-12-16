import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './config';

export const login = async (email: string, password: string, callback: (result: any) => void) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);

    if (!userCredential.user.emailVerified) {
      return callback({
        success: false,
        error: { code: 'email-not-verified', message: 'Email not verified' },
      });
    }

    callback({ success: true, user: userCredential.user });
  } catch (error: any) {
    callback({ success: false, error });
  }
};

export const register = async (email: string, password: string) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await sendEmailVerification(userCredential.user);
    return { success: true };
  } catch (error) {
    return { success: false, error };
  }
};

export const logout = async () => {
  try {
    await firebaseSignOut(auth);
    return { success: true };
  } catch (error) {
    return { success: false, error };
  }
};

export const onAuthChange = (callback: (user: any) => void) => {
  return onAuthStateChanged(auth, callback);
};

export const resendEmailVerification = async (callback: (result: any) => void) => {
  try {
    if (!auth.currentUser) {
      return callback({ success: false, error: 'No user logged in' });
    }

    await sendEmailVerification(auth.currentUser);
    callback({ success: true });
  } catch (error) {
    callback({ success: false, error });
  }
};

export const resetPassword = async (email: string, callback: (result: any) => void) => {
  try {
    await sendPasswordResetEmail(auth, email);
    callback({ success: true });
  } catch (error) {
    callback({ success: false, error });
  }
};
