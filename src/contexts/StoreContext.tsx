import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  query, 
  orderBy,
  where,
  serverTimestamp,
  deleteDoc,
  increment,
  setDoc
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from './AuthContext';

// --- Types ---

export interface Note {
  id: string;
  title: string;
  course: string;
  author: string;
  date: string;
  downloads: number;
  rating: number;
  category: string;
  authorId: string;
  fileName: string;
  fileUrl: string;
}

export interface Team {
  id: string;
  project: string;
  role: string;
  skills: string[];
  compatibility: number;
  postedBy: string;
  deadline: string;
  type: string;
  authorId: string;
}

export interface Event {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  category: string;
  attendees: number;
  price: string;
  image: string;
  tags: string[];
}

export interface LostItem {
  id: string;
  title: string;
  category: string;
  location: string;
  date: string;
  status: 'Lost' | 'Found';
  image: string;
  reward: string;
  verified: boolean;
  description?: string;
  postedBy: string;
  authorId: string;
}

export interface Product {
  id: string;
  title: string;
  price: number;
  condition: string;
  seller: string;
  image: string;
  category: string;
  authorId: string;
}

export interface Hackathon {
  id: string;
  title: string;
  organization: string;
  description: string;
  category: string;
  deadline: string;
  registrationUrl: string;
  image: string;
  tags: string[];
  isTrending: boolean;
}

export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'model';
  authorId: string;
  createdAt: { seconds: number; nanoseconds: number } | Date | null | { seconds: number; nanoseconds: number }; // Use more specific types than any
}

export interface Complaint {
  id: string;
  subject: string;
  category: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'Pending' | 'Under Review' | 'In Progress' | 'Resolved';
  date: string;
  updates: number;
  ref: string;
  description?: string;
  authorId: string;
}

export interface Skill {
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface UserProfile {
  id: string;
  bio: string;
  department: string;
  year: string;
  interests: string[];
  gpa: string;
  credits: string;
  skills: Skill[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'complaint' | 'event' | 'marketplace' | 'system';
  read: boolean;
  authorId: string;
  createdAt: { seconds: number; nanoseconds: number } | unknown;
}

interface StoreContextType {
  notes: Note[];
  teams: Team[];
  events: Event[];
  lostItems: LostItem[];
  products: Product[];
  hackathons: Hackathon[];
  chats: ChatMessage[];
  complaints: Complaint[];
  userProfile: UserProfile | null;
  notifications: Notification[];
  loading: boolean;
  addNote: (note: Omit<Note, 'id' | 'authorId'>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  incrementNoteDownloads: (id: string) => Promise<void>;
  rateNote: (id: string, currentRating: number) => Promise<void>;
  addTeam: (team: Omit<Team, 'id' | 'authorId'>) => Promise<void>;
  addLostItem: (item: Omit<LostItem, 'id' | 'authorId'>) => Promise<void>;
  addProduct: (product: Omit<Product, 'id' | 'authorId'>) => Promise<void>;
  addChatMessage: (msg: { content: string, role: 'user' | 'model' }) => Promise<void>;
  clearChats: () => Promise<void>;
  addComplaint: (complaint: Omit<Complaint, 'id' | 'ref' | 'status' | 'updates' | 'authorId'>) => Promise<void>;
  updateComplaintStatus: (id: string, status: Complaint['status']) => Promise<void>;
  updateUserProfile: (profile: Partial<UserProfile>) => Promise<void>;
  markNotificationAsRead: (id: string) => Promise<void>;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

// --- Provider ---

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [lostItems, setLostItems] = useState<LostItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [hackathons, setHackathons] = useState<Hackathon[]>([]);
  const [chats, setChats] = useState<ChatMessage[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.email === 'divya.putcha326@gmail.com') {
      import('../lib/seed').then(({ seedDatabase }) => seedDatabase());
    }
  }, [user]);

  useEffect(() => {
    // Only fetch if session is active (or public data)
    const unsubscribes: (() => void)[] = [];

    // Events are public
    const eventsUnsub = onSnapshot(collection(db, 'events'), (snapshot) => {
      setEvents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Event)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'events'));
    unsubscribes.push(eventsUnsub);

    if (user) {
      // Hackathons - Move inside if signed in
      const hackathonsUnsub = onSnapshot(collection(db, 'hackathons'), (snapshot) => {
        setHackathons(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Hackathon)));
      }, (error) => handleFirestoreError(error, OperationType.GET, 'hackathons'));
      unsubscribes.push(hackathonsUnsub);

      // Notes
      unsubscribes.push(onSnapshot(collection(db, 'notes'), (snapshot) => {
        setNotes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Note)));
      }, (error) => handleFirestoreError(error, OperationType.GET, 'notes')));

      // Teams
      unsubscribes.push(onSnapshot(collection(db, 'teams'), (snapshot) => {
        setTeams(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Team)));
      }, (error) => handleFirestoreError(error, OperationType.GET, 'teams')));

      // Lost Items
      unsubscribes.push(onSnapshot(collection(db, 'lostItems'), (snapshot) => {
        setLostItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LostItem)));
      }, (error) => handleFirestoreError(error, OperationType.GET, 'lostItems')));

      // Products
      unsubscribes.push(onSnapshot(collection(db, 'products'), (snapshot) => {
        setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
      }, (error) => handleFirestoreError(error, OperationType.GET, 'products')));

      // Chats
      const chatsQuery = query(collection(db, 'chats'), where('authorId', '==', user.uid), orderBy('createdAt', 'asc'));
      unsubscribes.push(onSnapshot(chatsQuery, (snapshot) => {
        setChats(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage)));
      }, (error) => handleFirestoreError(error, OperationType.GET, 'chats')));

      // Complaints - Filtered by rules
      const complaintsQuery = query(collection(db, 'complaints'), where('authorId', '==', user.uid));
      unsubscribes.push(onSnapshot(complaintsQuery, (snapshot) => {
        setComplaints(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Complaint)));
      }, (error) => handleFirestoreError(error, OperationType.GET, 'complaints')));

      // Notifications
      const notificationsQuery = query(
        collection(db, 'notifications'), 
        where('authorId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      unsubscribes.push(onSnapshot(notificationsQuery, (snapshot) => {
        setNotifications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification)));
      }, (error) => handleFirestoreError(error, OperationType.GET, 'notifications')));

      // User Profile
      unsubscribes.push(onSnapshot(doc(db, 'profiles', user.uid), (snapshot) => {
        if (snapshot.exists()) {
          setUserProfile({ id: snapshot.id, ...snapshot.data() } as UserProfile);
        } else {
          // Initialize default profile if not exists
          const defaultProfile: Omit<UserProfile, 'id'> = {
            bio: '',
            department: '',
            year: 'Sophomore',
            interests: [],
            gpa: '',
            credits: '',
            skills: []
          };
          setUserProfile({ id: user.uid, ...defaultProfile });
        }
      }, (error) => handleFirestoreError(error, OperationType.GET, `profiles/${user.uid}`)));
    }

    setLoading(false);
    return () => unsubscribes.forEach(unsub => unsub());
  }, [user]);

  const addNote = async (note: Omit<Note, 'id' | 'authorId'>) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'notes'), { ...note, authorId: user.uid, createdAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'notes');
    }
  };

  const deleteNote = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'notes', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `notes/${id}`);
    }
  };

  const incrementNoteDownloads = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notes', id), { downloads: increment(1) });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `notes/${id}`);
    }
  };

  const rateNote = async (id: string, currentRating: number) => {
    try {
      // Simple logic for demo: average it with a new random rating or just increment slightly
      const newRating = Number(((currentRating * 10 + 5) / 11).toFixed(1));
      await updateDoc(doc(db, 'notes', id), { rating: newRating });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `notes/${id}`);
    }
  };

  const addTeam = async (team: Omit<Team, 'id' | 'authorId'>) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'teams'), { ...team, authorId: user.uid, createdAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'teams');
    }
  };

  const addLostItem = async (item: Omit<LostItem, 'id' | 'authorId'>) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'lostItems'), { ...item, authorId: user.uid, createdAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'lostItems');
    }
  };

  const addProduct = async (product: Omit<Product, 'id' | 'authorId'>) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'products'), { ...product, authorId: user.uid, createdAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
    }
  };

  const addChatMessage = async (msg: { content: string, role: 'user' | 'model' }) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'chats'), { ...msg, authorId: user.uid, createdAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'chats');
    }
  };

  const clearChats = async () => {
    if (!user) return;
    try {
      // Firestore doesn't support bulk delete easily in client SDK without batching,
      // but for individual chat history it's usually manageable.
      // We'll just delete them one by one for this context.
      const chatDocs = chats.filter(c => c.authorId === user.uid);
      for (const c of chatDocs) {
        await deleteDoc(doc(db, 'chats', c.id));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'chats');
    }
  };

  const addComplaint = async (complaint: Omit<Complaint, 'id' | 'ref' | 'status' | 'updates' | 'authorId'>) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'complaints'), {
        ...complaint,
        authorId: user.uid,
        ref: `CP-${Math.floor(1000 + Math.random() * 9000)}`,
        status: 'Pending',
        updates: 0,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'complaints');
    }
  };

  const updateComplaintStatus = async (id: string, status: Complaint['status']) => {
    try {
      await updateDoc(doc(db, 'complaints', id), { status, updatedAt: serverTimestamp() });
      
      // Also add a notification for the user
      const complaint = complaints.find(c => c.id === id);
      if (complaint) {
        await addNotification({
          title: 'Complaint Update',
          message: `Your complaint "${complaint.subject}" is now ${status}.`,
          type: 'complaint',
          authorId: complaint.authorId
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `complaints/${id}`);
    }
  };

  const markNotificationAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `notifications/${id}`);
    }
  };

  const addNotification = async (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    try {
      await addDoc(collection(db, 'notifications'), {
        ...notification,
        read: false,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'notifications');
    }
  };

  const updateUserProfile = async (profileUpdate: Partial<UserProfile>) => {
    if (!user || !userProfile) return;
    try {
      const profileRef = doc(db, 'profiles', user.uid);
      // Ensure we have all fields required by security rules
      const { id: _id, ...currentData } = userProfile;
      void _id; // Mark as used for linter
      await setDoc(profileRef, { 
        ...currentData,
        ...profileUpdate, 
        updatedAt: serverTimestamp() 
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `profiles/${user.uid}`);
    }
  };

  return (
    <StoreContext.Provider value={{
      notes, teams, events, lostItems, products, hackathons, chats, complaints, userProfile, notifications, loading,
      addNote, deleteNote, incrementNoteDownloads, rateNote, addTeam, addLostItem, addProduct, deleteProduct, addChatMessage, clearChats, addComplaint, updateComplaintStatus, updateUserProfile,
      markNotificationAsRead, addNotification
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};
