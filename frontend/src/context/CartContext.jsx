import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { getCart, addToCart as apiAdd, updateCart as apiUpdate, removeFromCart as apiRemove, clearCart as apiClear, syncCart } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

const flattenItems = (responseData) => {
    // backend returns { items: [...flattened] }
    return responseData.items || [];
};

export const CartProvider = ({ children }) => {
    const { currentUser } = useAuth();
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);

    // ── Fetch cart from server or localStorage ─────────────────────────────
    const fetchCart = useCallback(async () => {
        if (currentUser) {
            try {
                const res = await getCart();
                setCart(flattenItems(res.data));
            } catch (err) {
                console.error('[Cart] Fetch failed:', err);
            }
        } else {
            const local = localStorage.getItem('cart');
            setCart(local ? JSON.parse(local) : []);
        }
        setLoading(false);
    }, [currentUser]);

    useEffect(() => {
        fetchCart();
    }, [fetchCart]);

    // ── FIX: Merge guest cart into DB cart on login ──────────────────────
    useEffect(() => {
        if (!currentUser || loading) return;

        const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
        if (localCart.length === 0) return;

        const itemsToSync = localCart.map(item => ({
            productId: item._id,
            quantity: item.quantity,
            size: item.size || null,
            color: item.color || null,
        }));

        syncCart(itemsToSync)
            .then(res => {
                setCart(flattenItems(res.data));
                localStorage.removeItem('cart');
            })
            .catch(err => console.error('[Cart] Guest sync failed:', err));
    }, [currentUser, loading]);

    // ── Save guest cart to localStorage ───────────────────────────────────
    useEffect(() => {
        if (!currentUser) {
            localStorage.setItem('cart', JSON.stringify(cart));
        }
    }, [cart, currentUser]);

    const addToCart = async (product, quantity = 1, size = null, color = null, selectedAttributes = {}) => {
        // If selectedAttributes is provided but size/color aren't, try to pull them from selectedAttributes for legacy backend compat
        const finalSize = size || selectedAttributes['Size'] || null;
        const finalColor = color || selectedAttributes['Color'] || null;

        if (currentUser) {
            try {
                const res = await apiAdd({
                    productId: product._id,
                    quantity,
                    size: finalSize,
                    color: finalColor,
                    selectedAttributes
                });
                setCart(flattenItems(res.data));
            } catch (err) {
                console.error('[Cart] Add failed:', err);
            }
        } else {
            setCart(prev => {
                const idx = prev.findIndex(i => {
                    const basicMatch = i._id === product._id && i.size === finalSize && i.color === finalColor;
                    if (!basicMatch) return false;
                    if (!selectedAttributes && !i.selectedAttributes) return true;
                    return JSON.stringify(i.selectedAttributes || {}) === JSON.stringify(selectedAttributes || {});
                });

                if (idx > -1) {
                    const next = [...prev];
                    next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
                    return next;
                }
                return [...prev, { ...product, quantity, size: finalSize, color: finalColor, selectedAttributes }];
            });
        }
    };

    const removeFromCart = async (productId, size, color, selectedAttributes = {}) => {
        if (currentUser) {
            try {
                const res = await apiRemove({ productId, size, color, selectedAttributes });
                setCart(flattenItems(res.data));
            } catch (err) {
                console.error('[Cart] Remove failed:', err);
            }
        } else {
            setCart(prev => prev.filter(i => {
                const basicMatch = i._id === productId && i.size === size && i.color === color;
                if (!basicMatch) return true;
                return JSON.stringify(i.selectedAttributes || {}) !== JSON.stringify(selectedAttributes || {});
            }));
        }
    };

    const updateQuantity = async (productId, size, color, quantity, selectedAttributes = {}) => {
        if (currentUser) {
            try {
                const res = await apiUpdate({ productId, size, color, quantity, selectedAttributes });
                setCart(flattenItems(res.data));
            } catch (err) {
                console.error('[Cart] Update failed:', err);
            }
        } else {
            setCart(prev => prev.map(i =>
                (i._id === productId && i.size === size && i.color === color && JSON.stringify(i.selectedAttributes || {}) === JSON.stringify(selectedAttributes || {}))
                    ? { ...i, quantity: Math.max(1, quantity) }
                    : i
            ));
        }
    };

    const clearCartItems = async () => {
        if (currentUser) {
            try {
                await apiClear();
                setCart([]);
            } catch (err) {
                console.error('[Cart] Clear failed:', err);
            }
        } else {
            setCart([]);
        }
    };

    const getCartTotal = () =>
        cart.reduce((total, item) => total + (item.price * item.quantity), 0);

    return (
        <CartContext.Provider value={{ cart, loading, addToCart, removeFromCart, updateQuantity, clearCart: clearCartItems, getCartTotal }}>
            {children}
        </CartContext.Provider>
    );
};
