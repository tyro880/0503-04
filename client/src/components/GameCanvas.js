import React, { useEffect, useRef, useCallback } from 'react';
import {
  TILE_SIZE,
  MAP_WIDTH,
  MAP_HEIGHT,
  TILE_TYPES,
  COLORS,
  ITEM_TYPES,
  ITEM_COLORS,
  BOMB_DELAY,
} from '../constants';

const CANVAS_WIDTH = MAP_WIDTH * TILE_SIZE;
const CANVAS_HEIGHT = MAP_HEIGHT * TILE_SIZE;

function GameCanvas({ gameState, playerNumber }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const timeRef = useRef(Date.now());

  const drawFloor = useCallback((ctx) => {
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        const isDark = (x + y) % 2 === 0;
        ctx.fillStyle = isDark ? COLORS.FLOOR_DARK : COLORS.FLOOR;
        ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }
  }, []);

  const drawWalls = useCallback((ctx, map) => {
    if (!map) return;

    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        const tileType = map[y][x];
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;

        if (tileType === TILE_TYPES.WALL) {
          ctx.fillStyle = COLORS.WALL;
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

          ctx.fillStyle = COLORS.WALL_DARK;
          ctx.fillRect(px, py + TILE_SIZE - 8, TILE_SIZE, 8);
          ctx.fillRect(px + TILE_SIZE - 8, py, 8, TILE_SIZE);

          ctx.strokeStyle = COLORS.WALL_DARK;
          ctx.lineWidth = 2;
          ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE / 2 - 4);
          ctx.strokeRect(px + 2, py + TILE_SIZE / 2 + 2, TILE_SIZE - 4, TILE_SIZE / 2 - 4);
        } else if (tileType === TILE_TYPES.BRICK) {
          ctx.fillStyle = COLORS.BRICK;
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

          ctx.fillStyle = COLORS.BRICK_DARK;
          ctx.fillRect(px, py + TILE_SIZE - 6, TILE_SIZE, 6);
          ctx.fillRect(px + TILE_SIZE - 6, py, 6, TILE_SIZE);

          ctx.strokeStyle = COLORS.BRICK_DARK;
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 2, py + 2, TILE_SIZE / 2 - 4, TILE_SIZE / 2 - 4);
          ctx.strokeRect(px + TILE_SIZE / 2, py + 2, TILE_SIZE / 2 - 2, TILE_SIZE / 2 - 4);
          ctx.strokeRect(px + 2, py + TILE_SIZE / 2, TILE_SIZE - 4, TILE_SIZE / 2 - 2);
        }
      }
    }
  }, []);

  const drawItems = useCallback((ctx, items) => {
    if (!items || items.length === 0) return;

    items.forEach((item) => {
      const radius = TILE_SIZE * 0.3;
      const pulseSize = 1 + Math.sin(Date.now() / 200) * 0.1;

      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.scale(pulseSize, pulseSize);

      ctx.fillStyle = ITEM_COLORS[item.type];
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.font = `bold ${radius}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      let icon = '';
      switch (item.type) {
        case ITEM_TYPES.SPEED:
          icon = '⚡';
          break;
        case ITEM_TYPES.BOMB:
          icon = '+';
          break;
        case ITEM_TYPES.RANGE:
          icon = '🔥';
          break;
        case ITEM_TYPES.PIERCE:
          icon = '💜';
          break;
      }
      ctx.fillText(icon, 0, 2);

      ctx.restore();
    });
  }, []);

  const drawBombs = useCallback((ctx, bombs) => {
    if (!bombs || bombs.length === 0) return;

    bombs.forEach((bomb) => {
      const radius = TILE_SIZE * 0.35;
      const timerRatio = bomb.timer / BOMB_DELAY;
      const pulseSize = 1 + Math.sin(Date.now() / 100) * (1 - timerRatio) * 0.2;

      ctx.save();
      ctx.translate(bomb.x, bomb.y);
      ctx.scale(pulseSize, pulseSize);

      ctx.fillStyle = COLORS.BOMB;
      ctx.beginPath();
      ctx.arc(0, 2, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.beginPath();
      ctx.arc(-radius * 0.3, -radius * 0.3, radius * 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = COLORS.BOMB_FUSE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -radius + 2);
      ctx.quadraticCurveTo(5, -radius - 5, 0, -radius - 8);
      ctx.stroke();

      const sparkPulse = Math.sin(Date.now() / 50) * 0.5 + 0.5;
      ctx.fillStyle = `rgba(255, 200, 0, ${0.5 + sparkPulse * 0.5})`;
      ctx.beginPath();
      ctx.arc(0, -radius - 8, 3 + sparkPulse * 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });
  }, []);

  const drawExplosions = useCallback((ctx, explosions) => {
    if (!explosions || explosions.length === 0) return;

    explosions.forEach((explosion) => {
      explosion.tiles.forEach((tile) => {
        const px = tile.x * TILE_SIZE;
        const py = tile.y * TILE_SIZE;

        const isCenter = tile.direction === 'center';
        const isEnd = tile.direction.includes('end');
        const isMid = tile.direction.includes('mid');

        const intensity = Math.sin(Date.now() / 50) * 0.2 + 0.8;

        ctx.save();
        ctx.globalAlpha = intensity;

        if (isCenter) {
          const gradient = ctx.createRadialGradient(
            px + TILE_SIZE / 2,
            py + TILE_SIZE / 2,
            0,
            px + TILE_SIZE / 2,
            py + TILE_SIZE / 2,
            TILE_SIZE / 2
          );
          gradient.addColorStop(0, COLORS.EXPLOSION_CENTER);
          gradient.addColorStop(0.5, COLORS.EXPLOSION_MID);
          gradient.addColorStop(1, COLORS.EXPLOSION_EDGE);

          ctx.fillStyle = gradient;
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        } else {
          ctx.fillStyle = COLORS.EXPLOSION_EDGE;
          ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);

          ctx.fillStyle = COLORS.EXPLOSION_MID;
          ctx.fillRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 16);

          if (isEnd) {
            ctx.fillStyle = COLORS.EXPLOSION_CENTER;
            ctx.beginPath();
            ctx.arc(
              px + TILE_SIZE / 2,
              py + TILE_SIZE / 2,
              TILE_SIZE / 4,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }

        ctx.restore();
      });
    });
  }, []);

  const getPlayerColor = (player) => {
    if (player.isAI) {
      return player.aiIndex === 1 ? COLORS.AI_1 : COLORS.AI_2;
    }
    return player.number === 1 ? COLORS.PLAYER_1 : COLORS.PLAYER_2;
  };

  const getPlayerLabel = (player) => {
    if (player.isAI) {
      return `AI${player.aiIndex}`;
    }
    return `P${player.number}`;
  };

  const drawPlayers = useCallback((ctx, players, playerNum) => {
    if (!players || players.length === 0) return;

    const humans = players.filter((p) => !p.isAI);
    const ais = players.filter((p) => p.isAI);
    const allPlayers = [...humans, ...ais];

    allPlayers.forEach((player) => {
      if (!player.alive) return;

      const isLocalPlayer = !player.isAI && player.number === playerNum;
      const color = getPlayerColor(player);
      const radius = TILE_SIZE * 0.35;

      ctx.save();
      ctx.translate(player.x, player.y);

      if (isLocalPlayer) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, radius + 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.beginPath();
      ctx.arc(-radius * 0.3, -radius * 0.3, radius * 0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.arc(-radius * 0.25, -radius * 0.15, radius * 0.2, 0, Math.PI * 2);
      ctx.arc(radius * 0.25, -radius * 0.15, radius * 0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.arc(-radius * 0.25, -radius * 0.1, radius * 0.1, 0, Math.PI * 2);
      ctx.arc(radius * 0.25, -radius * 0.1, radius * 0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = `bold ${radius * 0.5}px Arial`;
      ctx.fillStyle = 'white';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(getPlayerLabel(player), 0, radius * 0.3);

      ctx.restore();
    });
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    drawFloor(ctx);

    if (gameState) {
      drawWalls(ctx, gameState.map);
      drawItems(ctx, gameState.items);
      drawBombs(ctx, gameState.bombs);
      drawExplosions(ctx, gameState.explosions);
      drawPlayers(ctx, gameState.players, playerNumber);
    }

    animationRef.current = requestAnimationFrame(draw);
  }, [
    gameState,
    playerNumber,
    drawFloor,
    drawWalls,
    drawItems,
    drawBombs,
    drawExplosions,
    drawPlayers,
  ]);

  useEffect(() => {
    animationRef.current = requestAnimationFrame(draw);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      style={{
        border: '4px solid #333',
        borderRadius: '8px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        imageRendering: 'pixelated',
      }}
    />
  );
}

export default GameCanvas;
