import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, googleProvider } from '../firebase';
import {
    onAuthStateChanged,
    signOut,
    signInWithPopup,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    getIdTokenResult,
} from 'firebase/auth';
import api, { syncUser, getMe } from '../services/api';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [userProfile, setUserProfile] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);

    // ── Attach Firebase token to every axios request ───────────────────────
    useEffect(() => {
        const interceptor = api.interceptors.request.use(async (config) => {
            const user = auth.currentUser;
            if (user) {
                const token = await user.getIdToken();
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        });
        return () => api.interceptors.request.eject(interceptor);
    }, []);

    // ── Listen to Firebase auth state ──────────────────────────────────────
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setCurrentUser(user);

            if (user) {
                try {
                    // Always get fresh token to read current claims
                    const tokenResult = await getIdTokenResult(user, true);
                    setIsAdmin(tokenResult.claims.admin === true);

                    // Sync user to MongoDB (no Firestore)
                    const res = await syncUser({ fullName: user.displayName || '' });
                    setUserProfile(res.data);
                } catch (err) {
                    console.error('[Auth] Initial sync failed:', err);
                }
            } else {
                setUserProfile(null);
                setIsAdmin(false);
            }

            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const forceRefreshToken = async () => {
        if (!auth.currentUser) return;
        const tokenResult = await getIdTokenResult(auth.currentUser, true);
        setIsAdmin(tokenResult.claims.admin === true);
    };

    const login = async (email, password) => {
        const result = await signInWithEmailAndPassword(auth, email, password);
        await forceRefreshToken();
        return result;
    };

    const signup = async (email, password, fullName) => {
        // FIX: removed Firestore write — MongoDB is the single source of truth.
        // The onAuthStateChanged listener will call syncUser automatically.
        const result = await createUserWithEmailAndPassword(auth, email, password);
        await syncUser({ fullName });
        await forceRefreshToken();
        return result;
    };

    const signInWithGoogle = async () => {
        const result = await signInWithPopup(auth, googleProvider);
        await forceRefreshToken();
        return result.user;
    };

    const logout = async () => {
        try {
            await api.post('/api/auth/session-logout');
        } catch { /* ignore */ }
        await signOut(auth);
        setCurrentUser(null);
        setUserProfile(null);
        setIsAdmin(false);
    };

    const refreshProfile = async () => {
        try {
            const res = await getMe();
            setUserProfile(res.data);
        } catch (err) {
            console.error('[Auth] Profile refresh failed:', err);
        }
    };

    return (
        <AuthContext.Provider value={{
            currentUser,
            userProfile,
            isAdmin,
            loading,
            login,
            logout,
            signup,
            signInWithGoogle,
            forceRefreshToken,
            refreshProfile,
        }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
