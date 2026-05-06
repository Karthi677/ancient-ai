import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

export type ConnectionMode = 'online' | 'offline';

interface OfflineModeContextValue {
  mode: ConnectionMode;
  isOffline: boolean;
  setMode: (m: ConnectionMode) => void;
  toggleMode: () => void;
  /** true when browser navigator.onLine is also false */
  networkOffline: boolean;
}

const OfflineModeContext = createContext<OfflineModeContextValue>({
  mode: 'online',
  isOffline: false,
  setMode: () => {},
  toggleMode: () => {},
  networkOffline: false,
});

export const OfflineModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<ConnectionMode>(() => {
    try { return (localStorage.getItem('connectionMode') as ConnectionMode) || 'online'; }
    catch { return 'online'; }
  });
  const [networkOffline, setNetworkOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline  = () => setNetworkOffline(false);
    const handleOffline = () => { setNetworkOffline(true); setModeState('offline'); };
    window.addEventListener('online',  handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online',  handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const setMode = useCallback((m: ConnectionMode) => {
    setModeState(m);
    try { localStorage.setItem('connectionMode', m); } catch {}
  }, []);

  const toggleMode = useCallback(() => {
    setMode(mode === 'online' ? 'offline' : 'online');
  }, [mode, setMode]);

  return (
    <OfflineModeContext.Provider value={{
      mode,
      isOffline: mode === 'offline',
      setMode,
      toggleMode,
      networkOffline,
    }}>
      {children}
    </OfflineModeContext.Provider>
  );
};

export const useOfflineMode = () => useContext(OfflineModeContext);
