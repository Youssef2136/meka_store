import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { getWishlist, addToWishlist as apiAdd, removeFromWishlist as apiRemove } from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();
export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
    const { currentUser } = useAuth();
    const [wishlist, setWishlist] = useState([]);

    // ── Fetch wishlist from backend (if logged in) or localStorage ─────────
    const fetchWishlist = useCallback(async () => {
        if (currentUser) {
            try {
                const res = await getWishlist();
                setWishlist(res.data); // array of populated Product objects
            } catch (err) {
                console.error('[Wishlist] Fetch failed:', err);
                // Fallback to localStorage if request fails
                const local = localStorage.getItem('wishlist');
                setWishlist(local ? JSON.parse(local) : []);
            }
        } else {
            const local = localStorage.getItem('wishlist');
            setWishlist(local ? JSON.parse(local) : []);
        }
    }, [currentUser]);

    useEffect(() => {
        fetchWishlist();
    }, [fetchWishlist]);

    // ── Persist guest wishlist to localStorage ─────────────────────────────
    useEffect(() => {
        if (!currentUser) {
            localStorage.setItem('wishlist', JSON.stringify(wishlist));
        }
    }, [wishlist, currentUser]);

    const addToWishlist = async (product) => {
        if (currentUser) {
            try {
                const res = await apiAdd(product._id);
                setWishlist(res.data);
            } catch (err) {
                console.error('[Wishlist] Add failed:', err);
            }
        } else {
            setWishlist(prev => {
                if (prev.find(i => i._id === product._id)) return prev;
                return [...prev, product];
            });
        }
    };

    const removeFromWishlist = async (productId) => {
        if (currentUser) {
            try {
                const res = await apiRemove(productId);
                setWishlist(res.data);
            } catch (err) {
                console.error('[Wishlist] Remove failed:', err);
            }
        } else {
            setWishlist(prev => prev.filter(i => i._id !== productId));
        }
    };

    const toggleWishlist = (product) => {
        if (isInWishlist(product._id)) {
            removeFromWishlist(product._id);
        } else {
            addToWishlist(product);
        }
    };

    const isInWishlist = (productId) =>
        wishlist.some(i => i._id === productId);

    return (
        <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, toggleWishlist, isInWishlist }}>
            {children}
        </WishlistContext.Provider>
    );
};
