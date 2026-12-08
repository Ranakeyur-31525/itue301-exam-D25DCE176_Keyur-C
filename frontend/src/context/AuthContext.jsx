import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('swiftparcel_token') || '');
  const [customer, setCustomer] = useState(() => {
    try {
      const saved = localStorage.getItem('swiftparcel_customer');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const role = customer?.role || '';

  const login = (newToken, customerData) => {
    localStorage.setItem('swiftparcel_token', newToken);
    localStorage.setItem('swiftparcel_customer', JSON.stringify(customerData));
    setToken(newToken);
    setCustomer(customerData);
  };

  const logout = () => {
    localStorage.removeItem('swiftparcel_token');
    localStorage.removeItem('swiftparcel_customer');
    setToken('');
    setCustomer(null);
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
