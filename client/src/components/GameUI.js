import React from 'react';
import { ITEM_COLORS, ITEM_TYPES } from '../constants';

function GameUI({ gameState, playerNumber }) {
  if (!gameState || !gameState.players) return null;

  const localPlayer = gameState.players.find((p) => !p.isAI && p.number === playerNumber);

  if (!localPlayer) return null;

  return (
    <div
      style={{
        marginTop: '16px',
        padding: '16px',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderRadius: '12px',
        color: 'white',
        fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', gap: '24px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '12px', color: '#aaa', marginBottom: '4px' }}>
              玩家
            </div>
            <div
              style={{
                fontSize: '24px',
                fontWeight: 'bold',
                color: playerNumber === 1 ? '#FF6B6B' : '#4ECDC4',
              }}
            >
              P{playerNumber}
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '12px', color: '#aaa', marginBottom: '4px' }}>
              移动速度
            </div>
            <div style={{ display: 'flex', gap: '2px', justifyContent: 'center' }}>
              {Array(7)
                .fill(0)
                .map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: '8px',
                      height: '20px',
                      backgroundColor:
                        i < localPlayer.speed ? ITEM_COLORS[ITEM_TYPES.SPEED] : '#333',
                      borderRadius: '2px',
                      transition: 'background-color 0.2s',
                    }}
                  />
                ))}
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '12px', color: '#aaa', marginBottom: '4px' }}>
              炸弹数量
            </div>
            <div style={{ display: 'flex', gap: '2px', justifyContent: 'center' }}>
              {Array(5)
                .fill(0)
                .map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: '8px',
                      height: '20px',
                      backgroundColor:
                        i < localPlayer.bombCount ? ITEM_COLORS[ITEM_TYPES.BOMB] : '#333',
                      borderRadius: '2px',
                      transition: 'background-color 0.2s',
                    }}
                  />
                ))}
            </div>
            <div style={{ fontSize: '10px', color: '#888', marginTop: '2px' }}>
              可用: {localPlayer.bombCount - localPlayer.placedBombs}
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '12px', color: '#aaa', marginBottom: '4px' }}>
              爆炸范围
            </div>
            <div style={{ display: 'flex', gap: '2px', justifyContent: 'center' }}>
              {Array(8)
                .fill(0)
                .map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: '8px',
                      height: '20px',
                      backgroundColor:
                        i < localPlayer.bombRange ? ITEM_COLORS[ITEM_TYPES.RANGE] : '#333',
                      borderRadius: '2px',
                      transition: 'background-color 0.2s',
                    }}
                  />
                ))}
            </div>
          </div>

          {localPlayer.hasPierce && (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#aaa', marginBottom: '4px' }}>
                穿透效果
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                  padding: '4px 12px',
                  backgroundColor: ITEM_COLORS[ITEM_TYPES.PIERCE],
                  borderRadius: '6px',
                  animation: 'pulse 1s infinite',
                }}
              >
                <span style={{ fontSize: '18px' }}>💜</span>
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 'bold',
                    color: 'white',
                    textShadow: '0 1px 2px rgba(0,0,0,0.5)',
                  }}
                >
                  下一次穿透
                </span>
              </div>
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              padding: '8px 12px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '6px',
              fontSize: '12px',
            }}
          >
            <span style={{ color: '#FF6B6B', fontWeight: 'bold' }}>WASD</span> 移动
          </div>
          <div
            style={{
              padding: '8px 12px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '6px',
              fontSize: '12px',
            }}
          >
            <span style={{ color: '#4ECDC4', fontWeight: 'bold' }}>空格</span> 放炸弹
          </div>
        </div>
      </div>
    </div>
  );
}

export default GameUI;
