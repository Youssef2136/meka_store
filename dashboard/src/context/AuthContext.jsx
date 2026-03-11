import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, googleProvider } from '../firebase';
import {
    onAuthStateChanged,
    signOut,
    signInWithPopup,
    signInWithEmailAndPassword,
    getIdTokenResult,
    updatePassword,
    reauthenticateWithCredential,
    EmailAuthProvider
} from 'firebase/auth';
import axios from 'axios';
import api, { sessionLogout } from '../services/api';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);

    // Hardened Axios Interceptor for Dashboard - applying to our custom api instance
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

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setCurrentUser(user);
            if (user) {
                try {
                    // Strict admin check — MUST come from signed token claims
                    const tokenResult = await getIdTokenResult(user, true);
                    setIsAdmin(tokenResult.claims.admin === true);
                } catch (err) {
                    console.error('[Dashboard Auth] Claim verification failed:', err);
                    setIsAdmin(false);
                }
            } else {
                setIsAdmin(false);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const forceRefreshToken = async () => {
        if (!auth.currentUser) return;
        try {
            // Force-refresh to get latest claims from Firebase servers
            const tokenResult = await getIdTokenResult(auth.currentUser, true);
            setIsAdmin(tokenResult.claims.admin === true);
            return tokenResult;
        } catch (err) {
            console.error('[Dashboard Auth] Token refresh failed:', err);
        }
    };

    const logout = async () => {
        try {
            await sessionLogout();
        } catch (err) {
            console.error('[Dashboard Auth] Session logout failed:', err);
        }
        await signOut(auth);
        setCurrentUser(null);
        setIsAdmin(false);
    };

    const loginWithEmail = async (email, password) => {
        return await signInWithEmailAndPassword(auth, email, password);
    };

    const loginWithGoogle = async () => {
        return await signInWithPopup(auth, googleProvider);
    };

    const changePassword = async (currentPassword, newPassword) => {
        if (!auth.currentUser) throw new Error('No user logged in');

        // Firebase requires recent login for sensitive operations like password change.
        // We re-authenticate explicitly to ensure the operation succeeds.
        const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
        await reauthenticateWithCredential(auth.currentUser, credential);

        return await updatePassword(auth.currentUser, newPassword);
    };

    const value = {
        currentUser,
        isAdmin,
        loading,
        logout,
        loginWithEmail,
        loginWithGoogle,
        changePassword,
        forceRefreshToken
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
