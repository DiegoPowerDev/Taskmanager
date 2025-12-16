// 📁 store/fireStore.ts
import { create } from 'zustand';
import { getAuth } from 'firebase/auth';
import { auth, db } from '../firebase/config';
import { doc, setDoc, updateDoc, onSnapshot, getFirestore } from 'firebase/firestore';

interface Task {
  id: number;
  name: string;
  descrition: string;
  startDate: Date;
  endDate: Date;
  frequency: string;
  state: string;
  notes: any[];
  image: string;
}

interface FireStore {
  task: Task[];
  theme: string;
  textTheme: string;
  period: string;
  completed: boolean;
  lastTaskId: number;
  isReady: boolean; // ✅ Agregar flag de inicialización

  // Actions
  setTasks: (tasks: Task[]) => void;
  newTask: (task: Task) => Promise<void>;
  deleteTask: (taskId: number) => Promise<void>;
  completeTask: (taskId: number) => Promise<void>;
  restoreTask: (taskId: number) => Promise<void>;
  addNote: (taskId: number, note: any) => Promise<void>;
  updateEndDateTask: (taskId: number, newEndDate: Date) => Promise<void>;
  updateExpiredTasks: () => void;
  setPeriod: (period: string) => void;
  setCompleted: (completed: boolean) => void;
  initialize: () => Promise<void>; // ✅ Método de inicialización
}

export const useFireStore = create<FireStore>((set, get) => ({
  task: [],
  theme: '#000000',
  textTheme: '#ffffff',
  period: 'all',
  completed: false,
  lastTaskId: 0,
  isReady: false, // ✅ Inicialmente false

  // ✅ Método para inicializar el store
  initialize: async () => {
    try {
      const user = auth.currentUser; // ✅ Usar auth importado

      if (!user) {
        console.log('❌ No user found');
        set({ isReady: true });
        return;
      }

      const userDocRef = doc(db, 'users', user.uid); // ✅ Usar db importado

      const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();

          set({
            task: data.tasks || [],
            lastTaskId: data.lastTaskId || 0,
            theme: data.theme || '#000000',
            textTheme: data.textTheme || '#ffffff',
            isReady: true,
          });

          console.log('✅ Store initialized');
        } else {
          console.log('📄 Creating new user document');
          setDoc(userDocRef, {
            tasks: [],
            lastTaskId: 0,
            theme: '#000000',
            textTheme: '#ffffff',
          });

          set({ isReady: true });
        }
      });

      return unsubscribe;
    } catch (error) {
      console.error('❌ Initialization error:', error);
      set({ isReady: true });
    }
  },

  setTasks: (tasks) => set({ task: tasks }),

  newTask: async (task) => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) return;

      const db = getFirestore();
      const userDocRef = doc(db, 'users', user.uid);
      const currentTasks = get().task;

      await updateDoc(userDocRef, {
        tasks: [...currentTasks, task],
        lastTaskId: task.id,
      });

      set({ task: [...currentTasks, task], lastTaskId: task.id });
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  },

  deleteTask: async (taskId) => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) return;

      const db = getFirestore();
      const userDocRef = doc(db, 'users', user.uid);
      const currentTasks = get().task;
      const updatedTasks = currentTasks.filter((t) => t.id !== taskId);

      await updateDoc(userDocRef, {
        tasks: updatedTasks,
      });

      set({ task: updatedTasks });
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  },

  completeTask: async (taskId) => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) return;

      const db = getFirestore();
      const userDocRef = doc(db, 'users', user.uid);
      const currentTasks = get().task;
      const updatedTasks = currentTasks.map((t) =>
        t.id === taskId ? { ...t, state: 'completed' } : t
      );

      await updateDoc(userDocRef, {
        tasks: updatedTasks,
      });

      set({ task: updatedTasks });
    } catch (error) {
      console.error('Error completing task:', error);
      throw error;
    }
  },

  restoreTask: async (taskId) => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) return;

      const db = getFirestore();
      const userDocRef = doc(db, 'users', user.uid);
      const currentTasks = get().task;
      const updatedTasks = currentTasks.map((t) =>
        t.id === taskId ? { ...t, state: 'active' } : t
      );

      await updateDoc(userDocRef, {
        tasks: updatedTasks,
      });

      set({ task: updatedTasks });
    } catch (error) {
      console.error('Error restoring task:', error);
      throw error;
    }
  },

  addNote: async (taskId, note) => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) return;

      const db = getFirestore();
      const userDocRef = doc(db, 'users', user.uid);
      const currentTasks = get().task;

      const updatedTasks = currentTasks.map((t) => {
        if (t.id === taskId) {
          return {
            ...t,
            notes: [...(t.notes || []), { ...note, createdAt: new Date().toISOString() }],
          };
        }
        return t;
      });

      await updateDoc(userDocRef, {
        tasks: updatedTasks,
      });

      set({ task: updatedTasks });
    } catch (error) {
      console.error('Error adding note:', error);
      throw error;
    }
  },

  updateEndDateTask: async (taskId, newEndDate) => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) return;

      const db = getFirestore();
      const userDocRef = doc(db, 'users', user.uid);
      const currentTasks = get().task;
      const updatedTasks = currentTasks.map((t) =>
        t.id === taskId ? { ...t, endDate: newEndDate } : t
      );

      await updateDoc(userDocRef, {
        tasks: updatedTasks,
      });

      set({ task: updatedTasks });
    } catch (error) {
      console.error('Error updating end date:', error);
      throw error;
    }
  },

  updateExpiredTasks: () => {
    const now = new Date();
    const currentTasks = get().task;
    const updatedTasks = currentTasks.map((t) => {
      if (t.endDate < now && t.state !== 'completed') {
        return { ...t, state: 'expired' };
      }
      return t;
    });
    set({ task: updatedTasks });
  },

  setPeriod: (period) => set({ period }),

  setCompleted: (completed) => set({ completed }),
}));
