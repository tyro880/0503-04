import React, { useEffect, useState } from 'react';
import GameCanvas from './components/GameCanvas';
import GameUI from './components/GameUI';
import PlayerList from './components/PlayerList';
import { useGame } from './hooks/useGame';
import {
  TILE_SIZE,
  MAP_WIDTH,
  MAP_HEIGHT,
  TILE_TYPES,
  COLORS,
  ITEM_TYPES,
  ITEM_COLORS,
} from './constants';

function App() {
  const { gameState, playerNumber, connected, gameFull, connect, reset } = useGame();
  const [showStart, setShowStart] = useState(true);
  const [showGameOver, setShowGameOver] = useState(false);
  const [gameOverMessage, setGameOverMessage] = useState('');
  const [hasShownDeath, setHasShownDeath] = useState(false);

  useEffect(() => {
    if (connected) {
      setShowStart(false);
      setShowGameOver(false);
      setHasShownDeath(false);
    }
  }, [connected]);

  const getMyPlayer = () => {
    if (!gameState || !gameState.players) return null;
    return gameState.players.find((p) => p.number === playerNumber);
  };

  useEffect(() => {
    if (!gameState || !playerNumber) return;

    const myPlayer = getMyPlayer();

    if (myPlayer && !myPlayer.alive && !hasShownDeath && !showGameOver) {
      setHasShownDeath(true);
      setShowGameOver(true);
      setGameOverMessage('💀 你已被淘汰');
    }

    if (gameState.gameOver && !showGameOver) {
      setShowGameOver(true);
      if (gameState.winner === playerNumber) {
        setGameOverMessage('🎉 你赢了！');
      } else if (gameState.winner !== null) {
        setGameOverMessage('💀 你被炸死了！');
      } else {
        setGameOverMessage('⚔️ 平局！');
      }
    }
  }, [gameState, playerNumber, showGameOver, hasShownDeath]);

  const handleStart = () => {
    setShowGameOver(false);
    setHasShownDeath(false);
    connect();
  };

  const handleBackToHome = () => {
    reset();
    setShowStart(true);
    setShowGameOver(false);
    setHasShownDeath(false);
  };

  if (gameFull) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
          fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
          padding: '20px',
        }}
      >
        <h1 style={{ color: '#FF6B6B', fontSize: '48px', marginBottom: '16px' }}>
          💣 游戏已满
        </h1>
        <p style={{ color: '#aaa', fontSize: '18px' }}>
          当前游戏已达到最大玩家数量 (2人)
        </p>
        <p style={{ color: '#666', fontSize: '14px', marginTop: '8px' }}>
          请稍后重试或等待一局结束
        </p>
      </div>
    );
  }

  if (showStart) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
          fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
          padding: '20px',
        }}
      >
        <h1
          style={{
            color: 'white',
            fontSize: '56px',
            marginBottom: '8px',
            textShadow: '0 4px 8px rgba(0, 0, 0, 0.5)',
          }}
        >
          💣 泡泡堂
        </h1>
        <p style={{ color: '#888', fontSize: '18px', marginBottom: '40px' }}>
          Bomberman Online
        </p>

        <button
          onClick={handleStart}
          style={{
            padding: '16px 48px',
            fontSize: '20px',
            fontWeight: 'bold',
            color: 'white',
            backgroundColor: '#FF6B6B',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(255, 107, 107, 0.4)',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'scale(1.05)';
            e.target.style.boxShadow = '0 6px 24px rgba(255, 107, 107, 0.6)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'scale(1)';
            e.target.style.boxShadow = '0 4px 16px rgba(255, 107, 107, 0.4)';
          }}
        >
          开始游戏
        </button>

        <div
          style={{
            marginTop: '48px',
            padding: '24px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '12px',
            maxWidth: '400px',
          }}
        >
          <h3 style={{ color: 'white', marginBottom: '16px', fontSize: '18px' }}>
            游戏说明
          </h3>
          <div style={{ color: '#aaa', fontSize: '14px', lineHeight: '1.8' }}>
            <p>
              <span style={{ color: '#FF6B6B', fontWeight: 'bold' }}>WASD</span> 或{' '}
              <span style={{ color: '#FF6B6B', fontWeight: 'bold' }}>方向键</span> 移动角色
            </p>
            <p>
              <span style={{ color: '#4ECDC4', fontWeight: 'bold' }}>空格键</span> 放置炸弹
            </p>
            <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <p style={{ marginBottom: '8px' }}>道具说明:</p>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      backgroundColor: ITEM_COLORS[ITEM_TYPES.SPEED],
                      borderRadius: '50%',
                    }}
                  />
                  <span>红鞋 - 加速</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      backgroundColor: ITEM_COLORS[ITEM_TYPES.BOMB],
                      borderRadius: '50%',
                    }}
                  />
                  <span>蓝瓶 - 炸弹+1</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      backgroundColor: ITEM_COLORS[ITEM_TYPES.RANGE],
                      borderRadius: '50%',
                    }}
                  />
                  <span>黄瓶 - 范围+1</span>
                </div>
              </div>
            </div>
            <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <p style={{ marginBottom: '8px' }}>墙体说明:</p>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div
                    style={{
                      width: '20px',
                      height: '20px',
                      backgroundColor: COLORS.BRICK,
                      borderRadius: '2px',
                    }}
                  />
                  <span>棕色土墙 - 可炸毁</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div
                    style={{
                      width: '20px',
                      height: '20px',
                      backgroundColor: COLORS.WALL,
                      borderRadius: '2px',
                    }}
                  />
                  <span>灰色铁墙 - 不可炸毁</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
        padding: '20px',
        position: 'relative',
      }}
    >
      <h1
        style={{
          color: 'white',
          fontSize: '32px',
          marginBottom: '16px',
          textShadow: '0 2px 4px rgba(0, 0, 0, 0.5)',
        }}
      >
        💣 泡泡堂
        {playerNumber && (
          <span
            style={{
              fontSize: '18px',
              marginLeft: '12px',
              color: playerNumber === 1 ? '#FF6B6B' : '#4ECDC4',
            }}
          >
            玩家 {playerNumber}
          </span>
        )}
      </h1>

      <div style={{ position: 'relative' }}>
        <GameCanvas gameState={gameState} playerNumber={playerNumber} />

        {showGameOver && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              zIndex: 10,
            }}
          >
            <h2
              style={{
                color: 'white',
                fontSize: '36px',
                marginBottom: '24px',
                textShadow: '0 2px 8px rgba(0, 0, 0, 0.8)',
              }}
            >
              {gameOverMessage}
            </h2>
            {hasShownDeath ? (
              <div>
                <button
                  onClick={handleBackToHome}
                  style={{
                    padding: '14px 48px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: 'white',
                    backgroundColor: '#FF6B6B',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(255, 107, 107, 0.4)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'scale(1.05)';
                    e.target.style.boxShadow = '0 6px 20px rgba(255, 107, 107, 0.6)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'scale(1)';
                    e.target.style.boxShadow = '0 4px 12px rgba(255, 107, 107, 0.4)';
                  }}
                >
                  🏠 返回首页
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '16px' }}>
                <button
                  onClick={handleStart}
                  style={{
                    padding: '14px 32px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: 'white',
                    backgroundColor: '#4ECDC4',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(78, 205, 196, 0.4)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'scale(1.05)';
                    e.target.style.boxShadow = '0 6px 20px rgba(78, 205, 196, 0.6)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'scale(1)';
                    e.target.style.boxShadow = '0 4px 12px rgba(78, 205, 196, 0.4)';
                  }}
                >
                  🔄 再来一局
                </button>
                <button
                  onClick={handleBackToHome}
                  style={{
                    padding: '14px 32px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: 'white',
                    backgroundColor: '#666',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'scale(1.05)';
                    e.target.style.backgroundColor = '#888';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'scale(1)';
                    e.target.style.backgroundColor = '#666';
                  }}
                >
                  🏠 返回首页
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <GameUI gameState={gameState} playerNumber={playerNumber} />
      <PlayerList gameState={gameState} playerNumber={playerNumber} />
    </div>
  );
}

export default App;
