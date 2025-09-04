
import type { User } from '@/types';

// In a real app, this would be in a secure backend, not here.
const MOCK_USERS_STORAGE_KEY = 'mock_users';
const CURRENT_USER_SESSION_KEY = 'current_user_session';

// Helper to get users from localStorage
const getMockUsers = (): User[] => {
  if (typeof window === 'undefined') return [];
  const usersJson = localStorage.getItem(MOCK_USERS_STORAGE_KEY);
  return usersJson ? JSON.parse(usersJson) : [];
};

// Helper to save users to localStorage
const saveMockUsers = (users: User[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(users));
};

export const authService = {
  login: async (email: string): Promise<{ success: boolean; user?: User; message?: string }> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const users = getMockUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (user) {
      if (typeof window !== 'undefined') {
        localStorage.setItem(CURRENT_USER_SESSION_KEY, JSON.stringify(user));
      }
      return { success: true, user };
    }

    return { success: false, message: "Invalid credentials. Please try again." };
  },

  logout: async (): Promise<void> => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(CURRENT_USER_SESSION_KEY);
    }
    // In a real app, you'd also invalidate the session/token on the server.
    return Promise.resolve();
  },

  signUp: async (name: string, email: string): Promise<{ success: boolean; user?: User; message?: string }> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const users = getMockUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, message: "An account with this email already exists." };
    }

    const newUser: User = {
      id: `user_${new Date().getTime()}`,
      name,
      email,
      walletAddress: `0x${Math.random().toString(16).substr(2, 8)}...${Math.random().toString(16).substr(2, 4)}`,
    };

    const updatedUsers = [...users, newUser];
    saveMockUsers(updatedUsers);
    
    if (typeof window !== 'undefined') {
      localStorage.setItem(CURRENT_USER_SESSION_KEY, JSON.stringify(newUser));
    }

    return { success: true, user: newUser };
  },

  getCurrentUser: (): User | null => {
    if (typeof window === 'undefined') return null;
    const userJson = localStorage.getItem(CURRENT_USER_SESSION_KEY);
    return userJson ? JSON.parse(userJson) : null;
  },

  updateCurrentUser: (user: User): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(CURRENT_USER_SESSION_KEY, JSON.stringify(user));
    
    const users = getMockUsers();
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex > -1) {
        users[userIndex] = user;
        saveMockUsers(users);
    }
  },
};
