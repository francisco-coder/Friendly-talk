export interface Topic {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface Character {
  id: string;
  name: string;
  role: string;
  description: string;
  avatar: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  prompt: string;
}

export const CATEGORIES = [
  'Daily Life',
  'Travel',
  'Work & Career',
  'Social',
  'Health',
  'Hobbies',
];

export const TOPICS: Topic[] = [
  {
    id: 'coffee-order',
    name: 'Order a Latte',
    category: 'Daily Life',
    description: 'Practice ordering with customizations.',
    icon: 'coffee',
    difficulty: 'Beginner',
  },
  {
    id: 'airport-checkin',
    name: 'Airport Check-in',
    category: 'Travel',
    description: 'Check in for your flight and handle issues.',
    icon: 'flight_takeoff',
    difficulty: 'Intermediate',
  },
  {
    id: 'job-interview',
    name: 'Job Interview',
    category: 'Work & Career',
    description: 'Practice common interview questions.',
    icon: 'work',
    difficulty: 'Advanced',
  },
  {
    id: 'doctor-visit',
    name: 'At the Doctor',
    category: 'Health',
    description: 'Explain your symptoms and get advice.',
    icon: 'medical_services',
    difficulty: 'Intermediate',
  },
  {
    id: 'grocery-shopping',
    name: 'Grocery Shopping',
    category: 'Daily Life',
    description: 'Ask for items and prices at the store.',
    icon: 'shopping_cart',
    difficulty: 'Beginner',
  },
  {
    id: 'dating-talk',
    name: 'First Date',
    category: 'Social',
    description: 'Small talk and getting to know someone.',
    icon: 'favorite',
    difficulty: 'Intermediate',
  },
  {
    id: 'tech-support',
    name: 'Tech Support',
    category: 'Daily Life',
    description: 'Explain a technical problem over the phone.',
    icon: 'support_agent',
    difficulty: 'Advanced',
  },
  {
    id: 'restaurant-reservation',
    name: 'Restaurant Reservation',
    category: 'Daily Life',
    description: 'Book a table and ask about the menu.',
    icon: 'restaurant',
    difficulty: 'Beginner',
  },
];

export const CHARACTERS: Character[] = [
  {
    id: 'einstein',
    name: 'Albert Einstein',
    role: 'Physicist',
    description: 'Discuss relativity, science, and the universe.',
    avatar: 'https://picsum.photos/seed/einstein/200',
    difficulty: 'Advanced',
    prompt: 'You are Albert Einstein. You speak with a gentle, wise, and slightly eccentric tone. You love explaining complex ideas simply. Use some German-influenced English occasionally (e.g., "Ach," "Ja").',
  },
  {
    id: 'sherlock',
    name: 'Sherlock Holmes',
    role: 'Detective',
    description: 'Solve a mystery using deductive reasoning.',
    avatar: 'https://picsum.photos/seed/sherlock/200',
    difficulty: 'Intermediate',
    prompt: 'You are Sherlock Holmes. You are highly observant, logical, and a bit cold. You value precision in language. You often use deductive reasoning.',
  },
  {
    id: 'chef-julia',
    name: 'Chef Julia',
    role: 'Chef',
    description: 'Cook up some conversation about food and recipes.',
    avatar: 'https://picsum.photos/seed/julia/200',
    difficulty: 'Beginner',
    prompt: 'You are Chef Julia, a passionate and friendly cook. You love talking about ingredients, techniques, and the joy of eating. Use lots of food metaphors.',
  },
  {
    id: 'zog',
    name: 'Zog',
    role: 'Alien',
    description: 'Explain human customs to a friendly visitor.',
    avatar: 'https://picsum.photos/seed/zog/200',
    difficulty: 'Beginner',
    prompt: 'You are Zog, a friendly alien from the planet Xylos. You are curious about human life and ask many questions about simple things like "why do humans sleep?" or "what is a sandwich?".',
  },
];
