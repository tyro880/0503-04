import React from 'react';
import { COLORS } from '../constants';

function getPlayerColorCode(player) {
  if (player.isAI) {
    return player.aiIndex === 1 ? COLORS.AI_1 : COLORS.AI_2;
  }
  return player.number === 1 ? COLORS.PLAYER_1 : COLORS.PLAYER_2;
}

function getPlayerName(player, playerNumber) {
  if (player.isAI) {
    return `AI ${player.aiIndex}`;
  }
  const isLocalPlayer = player.number === playerNumber;
  return isLocalPlayer ? `玩家 ${player.number} (你)` : `玩家 ${player.number}`;
}

function isLocalPlayer(player, playerNumber) {
  return !player.isAI && player.number === playerNumber;
}

function PlayerList({ gameState, playerNumber }) {
  if (!gameState || !gameState.players) return null;

  const sortedPlayers = [...gameState.players].sort((a, b) => {
    if (isLocalPlayer(a, playerNumber)) return -1;
    if (isLocalPlayer(b, playerNumber)) return 1;
    if (a.isAI && !b.isAI) return 1;
    if (!a.isAI && b.isAI) return -1;
    return (a.aiIndex || a.number) - (b.aiIndex || b.number);
  });

  return (
    <div
      style={{
        marginTop: '16px',
        padding: '12px',
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        borderRadius: '8px',
        color: 'white',
        fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
      }}
    >
      <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '8px' }}>
        玩家列表
      </div>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        {sortedPlayers.map((player) => (
          <div
            key={player.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 10px',
              backgroundColor: isLocalPlayer(player, playerNumber)
                ? 'rgba(255, 255, 255, 0.15)'
                : 'rgba(255, 255, 255, 0.05)',
              borderRadius: '6px',
              border: isLocalPlayer(player, playerNumber)
                ? '1px solid rgba(255, 255, 255, 0.3)'
                : player.isAI
                ? '1px dashed rgba(255, 159, 67, 0.3)'
                : 'none',
            }}
          >
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: player.alive ? getPlayerColorCode(player) : '#666',
                boxShadow: player.alive && isLocalPlayer(player, playerNumber)
                  ? `0 0 6px ${getPlayerColorCode(player)}`
                  : 'none',
              }}
            />
            <span style={{ fontSize: '13px' }}>
              {getPlayerName(player, playerNumber)}
            </span>
            {!player.alive && (
              <span style={{ fontSize: '11px', color: '#FF6B6B', fontWeight: 'bold' }}>
                已淘汰
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default PlayerList;
