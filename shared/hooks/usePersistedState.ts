import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for managing state that persists to localStorage
 * Automatically syncs state with localStorage on changes
 * 
 * @param key - The localStorage key
 * @param initialValue - The initial value if no stored value exists
 * @returns A stateful value and setter function
 */
export function usePersistedState<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  // Initialize state from localStorage or use initial value
  const [state, setState] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Update localStorage when state changes
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      console.warn(`Error saving to localStorage key "${key}":`, error);
    }
  }, [key, state]);

  // Custom setter that handles function updates
  const setPersistedState = useCallback((value: T | ((prev: T) => T)) => {
    setState(prevState => {
      const newValue = value instanceof Function ? value(prevState) : value;
      return newValue;
    });
  }, []);

  return [state, setPersistedState];
}

/**
 * Custom hook for managing session storage (clears on browser close)
 */
export function useSessionState<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => {
    try {
      const item = sessionStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading sessionStorage key "${key}":`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      console.warn(`Error saving to sessionStorage key "${key}":`, error);
    }
  }, [key, state]);

  const setSessionState = useCallback((value: T | ((prev: T) => T)) => {
    setState(prevState => {
      const newValue = value instanceof Function ? value(prevState) : value;
      return newValue;
    });
  }, []);

  return [state, setSessionState];
}
