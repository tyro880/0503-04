import { useState, useEffect, useCallback, useRef } from 'react';
import io from 'socket.io-client';
import { SERVER_URL } from '../constants';

export function useGame() {
  const [gameState, setGameState] = useState(null);
  const [playerNumber, setPlayerNumber] = useState(null);
  const [connected, setConnected] = useState(false);
  const [gameFull, setGameFull] = useState(false);
  const socketRef = useRef(null);
  const keysRef = useRef({});

  const reset = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setGameState(null);
    setPlayerNumber(null);
    setConnected(false);
    setGameFull(false);
    keysRef.current = {};
  }, []);

  const connect = useCallback(() => {
    if (socketRef.current) return;

    reset();

    const socket = io(SERVER_URL);
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('game_full', () => {
      setGameFull(true);
    });

    socket.on('player_join', ({ playerNumber: num }) => {
      setPlayerNumber(num);
    });

    socket.on('game_state', (state) => {
      setGameState(state);
    });
  }, [reset]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (keysRef.current[e.code]) return;
      keysRef.current[e.code] = true;

      const direction = getDirectionFromKeys(keysRef.current);
      if (socketRef.current && direction) {
        socketRef.current.emit('player_move', direction);
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (socketRef.current) {
          socketRef.current.emit('place_bomb');
        }
      }
    };

    const handleKeyUp = (e) => {
      keysRef.current[e.code] = false;

      const direction = getDirectionFromKeys(keysRef.current);
      if (socketRef.current) {
        socketRef.current.emit('player_move', direction);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return {
    gameState,
    playerNumber,
    connected,
    gameFull,
    connect,
    reset,
  };
}

function getDirectionFromKeys(keys) {
  const direction = { x: 0, y: 0 };

  if (keys['KeyW'] || keys['ArrowUp']) direction.y = -1;
  if (keys['KeyS'] || keys['ArrowDown']) direction.y = 1;
  if (keys['KeyA'] || keys['ArrowLeft']) direction.x = -1;
  if (keys['KeyD'] || keys['ArrowRight']) direction.x = 1;

  if (direction.x !== 0 && direction.y !== 0) {
    return { x: 0, y: 0 };
  }

  return direction;
}
