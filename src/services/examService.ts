import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  addDoc, 
  query, 
  where,
  deleteDoc,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  duration: number;
  createdBy: string;
  createdAt: number;
  questionCount: number;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface Attempt {
  id: string;
  userId: string;
  examId: string;
  examTitle: string;
  score: number;
  totalQuestions: number;
  startedAt: number;
  completedAt?: number;
  status: 'in-progress' | 'completed';
  answers: Record<string, number>;
}

export const examService = {
  async createExam(exam: Omit<Exam, 'id' | 'createdAt' | 'createdBy'>) {
    const path = 'exams';
    try {
      if (!auth.currentUser) throw new Error('Not authenticated');
      const docRef = await addDoc(collection(db, path), {
        ...exam,
        createdBy: auth.currentUser.uid,
        createdAt: Date.now(),
        questionCount: 0
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async getExams() {
    const path = 'exams';
    try {
      const q = query(collection(db, path));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Exam));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async getExam(id: string) {
    const path = `exams/${id}`;
    try {
      const docSnap = await getDoc(doc(db, 'exams', id));
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Exam;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  async addQuestion(examId: string, question: Omit<Question, 'id'>) {
    const path = `exams/${examId}/questions`;
    try {
      const colRef = collection(db, 'exams', examId, 'questions');
      await addDoc(colRef, question);
      
      const examRef = doc(db, 'exams', examId);
      const examSnap = await getDoc(examRef);
      if (examSnap.exists()) {
        await updateDoc(examRef, {
          questionCount: (examSnap.data().questionCount || 0) + 1
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async getQuestions(examId: string) {
    const path = `exams/${examId}/questions`;
    try {
      const q = query(collection(db, 'exams', examId, 'questions'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Question));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async startAttempt(examId: string, examTitle: string) {
    const path = 'attempts';
    try {
      if (!auth.currentUser) throw new Error('Not authenticated');
      const attempt: Omit<Attempt, 'id'> = {
        userId: auth.currentUser.uid,
        examId,
        examTitle,
        score: 0,
        totalQuestions: 0,
        startedAt: Date.now(),
        status: 'in-progress',
        answers: {}
      };
      const docRef = await addDoc(collection(db, path), attempt);
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async submitAttempt(attemptId: string, answers: Record<string, number>, score: number, total: number) {
    const path = `attempts/${attemptId}`;
    try {
      await updateDoc(doc(db, 'attempts', attemptId), {
        answers,
        score,
        totalQuestions: total,
        status: 'completed',
        completedAt: Date.now()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async getAttempts(userId?: string) {
    const path = 'attempts';
    try {
      const q = userId 
        ? query(collection(db, path), where('userId', '==', userId))
        : query(collection(db, path));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Attempt));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }
};
