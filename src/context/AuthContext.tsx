import { createContext, useContext, useState, ReactNode } from 'react';

interface AuthState {
  isAuthenticated: boolean;
  email: string;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem('crm_auth') === '1'
  );
  const [email, setEmail] = useState(
    () => localStorage.getItem('crm_email') ?? ''
  );

  async function login(emailInput: string, password: string) {
    const r = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailInput, password }),
    });
    if (!r.ok) throw new Error('Identifiants incorrects');
    localStorage.setItem('crm_auth', '1');
    localStorage.setItem('crm_email', emailInput);
    setEmail(emailInput);
    setIsAuthenticated(true);
  }

  function logout() {
    fetch('/api/auth/logout', { method: 'POST' });
    localStorage.removeItem('crm_auth');
    localStorage.removeItem('crm_email');
    setEmail('');
    setIsAuthenticated(false);
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, email, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used inside AuthProvider');
  return ctx;
}
