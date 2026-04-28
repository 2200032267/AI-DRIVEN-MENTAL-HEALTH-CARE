


import type { User, JournalEntry, PsychTestResult } from '../types';

// This file simulates a backend user and data service using localStorage.
// In a real application, these functions would make API calls to a secure backend server
// which would interact with a database like MongoDB using Mongoose.

const USERS_DB_KEY = 'mindai_users';
const SESSION_KEY = 'mindai_session';

interface UserData {
    entries: JournalEntry[];
    testResults: PsychTestResult[];
    points: number;
}


// --- Helper Functions ---

const getUsers = (): Record<string, User> => {
  try {
    const users = localStorage.getItem(USERS_DB_KEY);
    return users ? JSON.parse(users) : {};
  } catch (e) {
    return {};
  }
};

const saveUsers = (users: Record<string, User>) => {
  localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
};

const getUserDataKey = (username: string) => `mindai_data_${username}`;

// --- Authentication Functions ---

/**
 * Simulates user registration.
 * In a real backend:
 * - Hash the password using bcrypt.
 * - Create a new User document in MongoDB.
 * - Return a JWT.
 */
export const register = async (name: string, username: string, password: string): Promise<{ success: boolean; message: string }> => {
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
  const users = getUsers();
  if (users[username]) {
    return { success: false, message: 'Username already exists.' };
  }
  
  // In a real app, hash the password!
  users[username] = { name, username, password };
  saveUsers(users);

  // Initialize data store for the new user
  localStorage.setItem(getUserDataKey(username), JSON.stringify({ entries: [], testResults: [], points: 0 }));
  
  // Log the user in after registration
  sessionStorage.setItem(SESSION_KEY, username);

  return { success: true, message: 'Registration successful!' };
};

/**
 * Simulates user login.
 * In a real backend:
 * - Find user by username in MongoDB.
 * - Compare hashed password using bcrypt.
 * - If valid, issue a JWT.
 */
export const login = async (username: string, password: string): Promise<{ success: boolean; message: string }> => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
    const users = getUsers();
    const user = users[username];

    if (user && user.password === password) {
        sessionStorage.setItem(SESSION_KEY, username);
        return { success: true, message: 'Login successful!' };
    }

    return { success: false, message: 'Invalid username or password.' };
};

/** Simulates user logout */
export const logout = () => {
    sessionStorage.removeItem(SESSION_KEY);
};

/** Checks for an active session */
export const getCurrentUser = (): string | null => {
    return sessionStorage.getItem(SESSION_KEY);
};

/** Retrieves the full account details for the logged-in user */
export const getCurrentUserAccount = async (): Promise<User | null> => {
    await new Promise(resolve => setTimeout(resolve, 100)); // Simulate slight delay
    const username = getCurrentUser();
    if (!username) return null;

    const users = getUsers();
    const user = users[username];

    if (user) {
        // Return a copy without the password for safety
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...userAccount } = user;
        return userAccount as User;
    }

    return null;
};


// --- Data Persistence Functions ---

/**
 * Simulates fetching all data for the logged-in user.
 * In a real backend:
 * - This would be multiple endpoints like /api/entries, /api/tests.
 * - The backend would use the user ID from the JWT to query MongoDB.
 * - e.g., `JournalEntry.find({ userId: req.user.id })`
 */
export const getCurrentUserData = async (): Promise<UserData | null> => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
    const username = getCurrentUser();
    if (!username) return null;

    try {
        const data = localStorage.getItem(getUserDataKey(username));
        const parsedData = data ? JSON.parse(data) : {};
        // Ensure points field exists for backward compatibility
        return { entries: [], testResults: [], points: 0, ...parsedData };
    } catch (e) {
        return { entries: [], testResults: [], points: 0 };
    }
};

/**
 * Simulates adding a new journal entry and awards points.
 * In a real backend:
 * - POST /api/entries
 * - `const newEntry = new JournalEntry({ ...req.body, userId: req.user.id });`
 * - `await newEntry.save();`
 * - `await User.findByIdAndUpdate(req.user.id, { $inc: { points: 10 } });`
 */
export const addJournalEntry = async (entry: JournalEntry): Promise<UserData | null> => {
    const username = getCurrentUser();
    if (!username) return null;
    
    const userData = await getCurrentUserData();
    if (!userData) return null;
    
    let pointsEarned = 10;
    if (entry.content.trim().split(/\s+/).length > 50) {
        pointsEarned += 5;
    }

    const newUserData: UserData = {
      ...userData,
      entries: [...userData.entries, entry],
      points: (userData.points || 0) + pointsEarned,
    };

    localStorage.setItem(getUserDataKey(username), JSON.stringify(newUserData));

    return newUserData;
};

/**
 * Simulates adding a new psychology test result and awards points.
 * In a real backend:
 * - POST /api/tests
 * - `const newTest = new PsychTestResult({ ...req.body, userId: req.user.id });`
 * - `await newTest.save();`
 * - `await User.findByIdAndUpdate(req.user.id, { $inc: { points: 20 } });`
 */
export const addPsychTestResult = async (result: PsychTestResult): Promise<UserData | null> => {
    const username = getCurrentUser();
    if (!username) return null;
    
    const userData = await getCurrentUserData();
    if (!userData) return null;
    
    const pointsEarned = 20;

    const newUserData: UserData = {
        ...userData,
        testResults: [...userData.testResults, result],
        points: (userData.points || 0) + pointsEarned,
    };
    
    localStorage.setItem(getUserDataKey(username), JSON.stringify(newUserData));
    
    return newUserData;
};