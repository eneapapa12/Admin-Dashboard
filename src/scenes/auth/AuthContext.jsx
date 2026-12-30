import React, { createContext, useContext, useState } from 'react';
import Cookies from 'js-cookie';
import { mockDataTeam } from '../../data/mockData'; // Adjust path as needed

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = Cookies.get('user');
    if (!savedUser) return null;

    const parsedUser = JSON.parse(savedUser);
    // Normalize role field for consistency in sidebar display
    return {
      ...parsedUser,
      role: parsedUser.access || parsedUser.role || '',
    };
  });

  const login = (email, password) => {
    const lowerEmail = email.toLowerCase();

    // Password rules
    const ADMIN_PASSWORD = 'admin123';
    const MANAGER_PASSWORD = 'manager123';

    // Combine mockDataTeam and registered users from cookies
    const registeredUsers = JSON.parse(Cookies.get('registeredUsers') || '[]');
    const allUsers = [...mockDataTeam, ...registeredUsers];

    const foundUser = allUsers.find(
      (u) => u.email.toLowerCase() === lowerEmail
    );

    if (!foundUser) {
      throw new Error('User not found');
    }

    if (
      (foundUser.access === 'Admin' && password !== ADMIN_PASSWORD) ||
      (foundUser.access === 'Manager' && password !== MANAGER_PASSWORD)
    ) {
      throw new Error('Invalid password');
    }

    // Normalize the user object to always have a role property for sidebar
    const userWithRole = {
      ...foundUser,
      role: foundUser.access || foundUser.role || '',
    };

    Cookies.set('user', JSON.stringify(userWithRole), { expires: 7 });
    setUser(userWithRole);
  };

  const logout = () => {
    Cookies.remove('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
