import { db } from './firebase';
import { collection, addDoc, getDocs, serverTimestamp } from 'firebase/firestore';

const initialNotes = [];

const initialTeams = [
  { project: 'Campus Navigation AR', role: 'Frontend Dev', skills: ['Three.js', 'React', 'TypeScript'], compatibility: 92, postedBy: 'Sarah Connor', deadline: '2 days left', type: 'Hackathon', authorId: 'system', createdAt: serverTimestamp() },
  { project: 'Smart Canteen Bot', role: 'Python Dev', skills: ['FastAPI', 'PyTorch', 'Dialogflow'], compatibility: 78, postedBy: 'John Wick', deadline: '1 week left', type: 'Side Project', authorId: 'system', createdAt: serverTimestamp() },
];

const initialEvents = [
  { title: 'Global Tech Summit 2024', date: 'May 20, 2024', time: '10:00 AM - 4:00 PM', location: 'Main Auditorium', category: 'Technology', attendees: 1240, price: 'Free', image: 'https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?auto=format&fit=crop&q=80&w=800', tags: ['AI', 'Robotics', 'Future'], createdAt: serverTimestamp() },
  { title: 'Campus Musical Night', date: 'May 22, 2024', time: '6:30 PM - 10:00 PM', location: 'Open Theatre', category: 'Entertainment', attendees: 3500, price: '$5.00', image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=800', tags: ['Music', 'Live', 'Vibes'], createdAt: serverTimestamp() },
];

const initialLostItems = [
  { title: 'Apple AirPods Pro', category: 'Electronics', location: 'Central Library, 2nd Floor', date: 'May 16, 2024', status: 'Lost', image: 'https://images.unsplash.com/photo-1588423770574-9193216fc6f1?auto=format&fit=crop&q=80&w=400', reward: 'Free Meal coupon', verified: true, postedBy: 'Alex Rivers', authorId: 'system', createdAt: serverTimestamp() },
  { title: 'Water Bottle (Hydro Flask)', category: 'Daily Essentials', location: 'Gym Area', date: 'May 15, 2024', status: 'Found', image: 'https://images.unsplash.com/photo-1602143399827-bd9596a73c77?auto=format&fit=crop&q=80&w=400', reward: '-', verified: false, postedBy: 'Sam Wilson', authorId: 'system', createdAt: serverTimestamp() },
];

const initialProducts = [
  { title: 'Calculus Early Transcendentals', price: 45, condition: 'Like New', seller: 'Emma W.', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400', category: 'Books', authorId: 'system', createdAt: serverTimestamp() },
  { title: 'Ergonomic Desk Chair', price: 85, condition: 'Used', seller: 'David K.', image: 'https://images.unsplash.com/photo-1505797149-43b007662c21?auto=format&fit=crop&q=80&w=400', category: 'Furniture', authorId: 'system', createdAt: serverTimestamp() },
];

const initialHackathons = [
  { 
    title: 'Nexus AI global Hackathon', 
    organization: 'Google Cloud & NVIDIA', 
    description: 'Build the next generation of generative AI agents and tools.',
    category: 'AI', 
    deadline: 'June 25, 2024',
    registrationUrl: 'https://unstop.com',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=800',
    tags: ['Gemini', 'TensorFlow', 'Python'],
    isTrending: true,
    createdAt: serverTimestamp()
  },
  { 
    title: 'CyberStrike 2024', 
    organization: 'IEEE CS Chapter', 
    description: 'Capture the flag and secure the campus network.',
    category: 'Cybersecurity', 
    deadline: 'July 10, 2024',
    registrationUrl: 'https://unstop.com',
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800',
    tags: ['CTF', 'Pentesting', 'SecOps'],
    isTrending: false,
    createdAt: serverTimestamp()
  },
  { 
    title: 'HealthTech Innovation Challenge', 
    organization: 'WHO & MIT Media Lab', 
    description: 'Solving healthcare accessibility with wearable technology.',
    category: 'Healthcare', 
    deadline: 'June 18, 2024',
    registrationUrl: 'https://unstop.com',
    image: 'https://images.unsplash.com/photo-1576091160550-217359f42f8c?auto=format&fit=crop&q=80&w=800',
    tags: ['IoT', 'Arduino', 'React Native'],
    isTrending: true,
    createdAt: serverTimestamp()
  },
];

export async function seedDatabase() {
  console.log('Seeding database...');
  
  const seedCollection = async (collName: string, data: Record<string, unknown>[]) => {
    const collRef = collection(db, collName);
    const snapshot = await getDocs(collRef);
    if (snapshot.empty) {
      for (const item of data) {
        await addDoc(collRef, item);
      }
      console.log(`Seeded ${collName}`);
    } else {
      console.log(`${collName} already has data`);
    }
  };

  await seedCollection('notes', initialNotes);
  await seedCollection('teams', initialTeams);
  await seedCollection('events', initialEvents);
  await seedCollection('lostItems', initialLostItems);
  await seedCollection('products', initialProducts);
  await seedCollection('hackathons', initialHackathons);
  
  console.log('Seeding complete.');
}
