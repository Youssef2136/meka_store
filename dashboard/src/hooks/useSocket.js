import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

/**
 * useSocket — connects to the backend Socket.io server and listens to events.
 *
 * Usage:
 *   useSocket('new_order', (data) => console.log('New order:', data));
 *   useSocket('order_updated', (data) => refetch());
 *
 * @param {string} event - The socket event name to listen to
 * @param {Function} handler - Callback function when the event fires
 */
const useSocket = (event, handler) => {
    const socketRef = useRef(null);

    useEffect(() => {
        // Connect to the backend (proxied by Vite in dev, same host in prod)
        socketRef.current = io('/', {
            path: '/socket.io',
            transports: ['websocket', 'polling'],
        });

        socketRef.current.on('connect', () => {
            console.log('[Socket.io] Connected:', socketRef.current.id);
        });

        if (event && handler) {
            socketRef.current.on(event, handler);
        }

        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
            }
        };
    }, [event]); // eslint-disable-line react-hooks/exhaustive-deps

    return socketRef.current;
};

export default useSocket;
