import React from 'react';

function PlayerList({ gameState, playerNumber }) {
  if (!gameState || !gameState.players) return null;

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
      <div style={{ display: 'flex', gap: '16px' }}>
        {gameState.players.map((player) => (
          <div
            key={player.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              backgroundColor: player.number === playerNumber ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)',
              borderRadius: '6px',
              border: player.number === playerNumber ? '1px solid rgba(255, 255, 255, 0.3)' : 'none',
            }}
          >
            <div
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: player.alive
                  ? player.number === 1
                    ? '#FF6B6B'
                    : '#4ECDC4'
                  : '#666',
              }}
            />
            <span style={{ fontSize: '14px' }}>
              玩家 {player.number}
              {player.number === playerNumber && ' (你)'}
            </span>
            {!player.alive && (
              <span style={{ fontSize: '12px', color: '#FF6B6B' }}>已淘汰</span>
            )}
          </div>
        ))}
        {gameState.players.length < 2 && (
          <div
            style={{
              padding: '8px 12px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '6px',
              fontSize: '14px',
              color: '#888',
            }}
          >
            等待玩家 2 加入...
          </div>
        )}
      </div>
    </div>
  );
}

export default PlayerList;
