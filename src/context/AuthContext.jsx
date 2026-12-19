import { useEffect, useState } from 'react';
import { loginUser, registerUser, seedAdminUser } from '../services/userService';
import { AuthContext } from './authContextObject';

const SESSION_KEY = 'ntdata-session';

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession);

  useEffect(() => {
    seedAdminUser().catch((error) => console.error('Nepavyko sukurti administratoriaus:', error));
  }, []);

  const saveUser = (nextUser) => {
    if (nextUser) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }

    setUser(nextUser);
  };

  const value = {
    user,
    login: async (username, password) => saveUser(await loginUser(username, password)),
    register: async (username, password) => saveUser(await registerUser(username, password)),
    logout: () => saveUser(null)
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
