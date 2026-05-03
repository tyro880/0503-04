const {
  TILE_SIZE,
  MAP_WIDTH,
  MAP_HEIGHT,
  PLAYER_INITIAL_SPEED,
  PLAYER_INITIAL_BOMBS,
  PLAYER_INITIAL_RANGE,
  PLAYER_INITIAL_HP,
  BOMB_DELAY,
  EXPLOSION_DURATION,
  TILE_TYPES,
  ITEM_TYPES,
  GAME_TICK_INTERVAL,
  AI_CONFIG,
  GAME_OUTCOME,
} = require('./constants');

class Game {
  constructor() {
    this.reset();
  }

  reset() {
    this.players = new Map();
    this.bombs = [];
    this.explosions = [];
    this.items = [];
    this.map = this.generateMap();
    this.gameLoopId = null;
    this.lastTick = Date.now();
    this.gameOver = false;
    this.winner = null;
    this.outcome = GAME_OUTCOME.ONGOING;
    this.ais = new Map();
    this.explodedBombIds = new Set();
  }

  isSafeSpawn(tx, ty) {
    if (tx < 1 || tx >= MAP_WIDTH - 1 || ty < 1 || ty >= MAP_HEIGHT - 1) {
      return false;
    }
    if (tx % 2 === 0 && ty % 2 === 0) {
      return false;
    }
    return true;
  }

  generateMap() {
    const map = [];
    for (let y = 0; y < MAP_HEIGHT; y++) {
      const row = [];
      for (let x = 0; x < MAP_WIDTH; x++) {
        if (x === 0 || x === MAP_WIDTH - 1 || y === 0 || y === MAP_HEIGHT - 1) {
          row.push(TILE_TYPES.WALL);
        } else if (x % 2 === 0 && y % 2 === 0) {
          row.push(TILE_TYPES.WALL);
        } else if (
          (x === 1 && y === 1) ||
          (x === 1 && y === 2) ||
          (x === 2 && y === 1) ||
          (x === MAP_WIDTH - 2 && y === MAP_HEIGHT - 2) ||
          (x === MAP_WIDTH - 2 && y === MAP_HEIGHT - 3) ||
          (x === MAP_WIDTH - 3 && y === MAP_HEIGHT - 2) ||
          (x === MAP_WIDTH - 2 && y === 1) ||
          (x === MAP_WIDTH - 2 && y === 2) ||
          (x === MAP_WIDTH - 3 && y === 1) ||
          (x === 1 && y === MAP_HEIGHT - 2) ||
          (x === 1 && y === MAP_HEIGHT - 3) ||
          (x === 2 && y === MAP_HEIGHT - 2)
        ) {
          row.push(TILE_TYPES.EMPTY);
        } else {
          row.push(Math.random() > 0.3 ? TILE_TYPES.BRICK : TILE_TYPES.EMPTY);
        }
      }
      map.push(row);
    }
    return map;
  }

  addPlayer(socketId, playerNumber) {
    const spawnX = playerNumber === 1 ? 1 : MAP_WIDTH - 2;
    const spawnY = playerNumber === 1 ? 1 : MAP_HEIGHT - 2;

    const player = {
      id: socketId,
      number: playerNumber,
      isAI: false,
      x: spawnX * TILE_SIZE + TILE_SIZE / 2,
      y: spawnY * TILE_SIZE + TILE_SIZE / 2,
      tileX: spawnX,
      tileY: spawnY,
      speed: PLAYER_INITIAL_SPEED,
      bombCount: PLAYER_INITIAL_BOMBS,
      bombRange: PLAYER_INITIAL_RANGE,
      hp: PLAYER_INITIAL_HP,
      alive: true,
      direction: { x: 0, y: 0 },
      placedBombs: 0,
      targetTileX: spawnX,
      targetTileY: spawnY,
      hasPierce: false,
    };

    this.players.set(socketId, player);
    return player;
  }

  addAIPlayer(aiId, aiIndex, spawnX, spawnY) {
    const ai = {
      id: aiId,
      number: 100 + aiIndex,
      aiIndex: aiIndex,
      isAI: true,
      x: spawnX * TILE_SIZE + TILE_SIZE / 2,
      y: spawnY * TILE_SIZE + TILE_SIZE / 2,
      tileX: spawnX,
      tileY: spawnY,
      speed: AI_CONFIG.INITIAL_SPEED,
      bombCount: AI_CONFIG.INITIAL_BOMBS,
      bombRange: AI_CONFIG.INITIAL_RANGE,
      hp: PLAYER_INITIAL_HP,
      alive: true,
      direction: { x: 0, y: 0 },
      placedBombs: 0,
      targetTileX: spawnX,
      targetTileY: spawnY,
      hasPierce: false,
      nextDirectionChangeTime: Date.now() + this.randomInRange(
        AI_CONFIG.DIRECTION_CHANGE_INTERVAL.min,
        AI_CONFIG.DIRECTION_CHANGE_INTERVAL.max
      ),
      nextBombTime: Date.now() + this.randomInRange(
        AI_CONFIG.BOMB_PLACE_INTERVAL.min,
        AI_CONFIG.BOMB_PLACE_INTERVAL.max
      ),
    };

    this.ais.set(aiId, ai);
    return ai;
  }

  initializeAIs() {
    const spawnPositions = [
      { x: MAP_WIDTH - 2, y: 1 },
      { x: 1, y: MAP_HEIGHT - 2 },
      { x: MAP_WIDTH - 2, y: MAP_HEIGHT - 2 },
    ];

    let aiIndex = 1;
    for (const pos of spawnPositions) {
      if (aiIndex > 2) break;

      if (this.isWalkable(pos.x, pos.y)) {
        const ai = this.addAIPlayer(`ai_${aiIndex}`, aiIndex, pos.x, pos.y);
        this.decideAIDirection(ai);
        aiIndex++;
      }
    }

    if (aiIndex <= 2) {
      for (let x = 1; x < MAP_WIDTH - 1 && aiIndex <= 2; x++) {
        for (let y = 1; y < MAP_HEIGHT - 1 && aiIndex <= 2; y++) {
          if (this.isWalkable(x, y)) {
            const isOccupied = Array.from(this.players.values()).some((p) => {
              const px = Math.floor(p.x / TILE_SIZE);
              const py = Math.floor(p.y / TILE_SIZE);
              return px === x && py === y;
            }) || Array.from(this.ais.values()).some((a) => {
              const ax = Math.floor(a.x / TILE_SIZE);
              const ay = Math.floor(a.y / TILE_SIZE);
              return ax === x && ay === y;
            });

            if (!isOccupied) {
              const ai = this.addAIPlayer(`ai_${aiIndex}`, aiIndex, x, y);
              this.decideAIDirection(ai);
              aiIndex++;
            }
          }
        }
      }
    }
  }

  removePlayer(socketId) {
    this.players.delete(socketId);
  }

  randomInRange(min, max) {
    return min + Math.random() * (max - min);
  }

  getAllPlayers() {
    const all = [];
    for (const p of this.players.values()) {
      all.push(p);
    }
    for (const a of this.ais.values()) {
      all.push(a);
    }
    return all;
  }

  setPlayerDirection(socketId, direction) {
    const player = this.players.get(socketId);
    if (player && player.alive) {
      player.direction = direction;
    }
  }

  hasBombAt(tileX, tileY) {
    return this.bombs.some(
      (b) => Math.floor(b.x / TILE_SIZE) === tileX && Math.floor(b.y / TILE_SIZE) === tileY
    );
  }

  placeBomb(socketId) {
    const player = this.players.get(socketId);
    if (!player || !player.alive) return null;
    return this.doPlaceBomb(player);
  }

  placeBombForAI(ai) {
    if (!ai || !ai.alive) return null;
    return this.doPlaceBomb(ai);
  }

  doPlaceBomb(player) {
    if (player.placedBombs >= player.bombCount) return null;

    const tileX = Math.floor(player.x / TILE_SIZE);
    const tileY = Math.floor(player.y / TILE_SIZE);

    if (!this.isWalkable(tileX, tileY)) return null;

    if (this.hasBombAt(tileX, tileY)) return null;

    const hasPierce = player.hasPierce;
    if (hasPierce) {
      player.hasPierce = false;
    }

    const bomb = {
      id: Date.now() + Math.random(),
      x: tileX * TILE_SIZE + TILE_SIZE / 2,
      y: tileY * TILE_SIZE + TILE_SIZE / 2,
      timer: BOMB_DELAY,
      range: player.bombRange,
      ownerId: player.id,
      owner: player,
      hasPierce: hasPierce,
    };

    this.bombs.push(bomb);
    player.placedBombs++;

    return bomb;
  }

  isWalkable(tileX, tileY) {
    if (tileX < 0 || tileX >= MAP_WIDTH || tileY < 0 || tileY >= MAP_HEIGHT) {
      return false;
    }
    const tile = this.map[tileY][tileX];
    return tile === TILE_TYPES.EMPTY;
  }

  canMoveTo(x, y, width, height, ignorePlayerId = null) {
    const left = Math.floor((x - width / 2) / TILE_SIZE);
    const right = Math.floor((x + width / 2 - 1) / TILE_SIZE);
    const top = Math.floor((y - height / 2) / TILE_SIZE);
    const bottom = Math.floor((y + height / 2 - 1) / TILE_SIZE);

    for (let ty = top; ty <= bottom; ty++) {
      for (let tx = left; tx <= right; tx++) {
        if (!this.isWalkable(tx, ty)) {
          return false;
        }
      }
    }

    const playerSize = TILE_SIZE;
    for (const [id, other] of this.players) {
      if (id === ignorePlayerId || !other.alive) continue;
      const dx = x - other.x;
      const dy = y - other.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < playerSize) {
        return false;
      }
    }

    return true;
  }

  getPlayerCollisionBox(x, y) {
    const size = TILE_SIZE;
    return {
      left: x - size / 2,
      right: x + size / 2,
      top: y - size / 2,
      bottom: y + size / 2,
    };
  }

  isTileBlocking(box, tileX, tileY) {
    const tileLeft = tileX * TILE_SIZE;
    const tileRight = (tileX + 1) * TILE_SIZE;
    const tileTop = tileY * TILE_SIZE;
    const tileBottom = (tileY + 1) * TILE_SIZE;

    return !(box.right <= tileLeft || box.left >= tileRight || box.bottom <= tileTop || box.top >= tileBottom);
  }

  checkBombCollision(box) {
    for (const bomb of this.bombs) {
      const bombBox = {
        left: bomb.x - TILE_SIZE / 2,
        right: bomb.x + TILE_SIZE / 2,
        top: bomb.y - TILE_SIZE / 2,
        bottom: bomb.y + TILE_SIZE / 2,
      };

      if (!(box.right <= bombBox.left || box.left >= bombBox.right ||
            box.bottom <= bombBox.top || box.top >= bombBox.bottom)) {
        const bombTileX = Math.floor(bomb.x / TILE_SIZE);
        const bombTileY = Math.floor(bomb.y / TILE_SIZE);
        return { blocked: true, tileX: bombTileX, tileY: bombTileY };
      }
    }
    return { blocked: false };
  }

  checkWallCollision(box) {
    const minTileX = Math.floor(box.left / TILE_SIZE);
    const maxTileX = Math.floor((box.right - 1) / TILE_SIZE);
    const minTileY = Math.floor(box.top / TILE_SIZE);
    const maxTileY = Math.floor((box.bottom - 1) / TILE_SIZE);

    for (let ty = minTileY; ty <= maxTileY; ty++) {
      for (let tx = minTileX; tx <= maxTileX; tx++) {
        if (!this.isWalkable(tx, ty)) {
          if (this.isTileBlocking(box, tx, ty)) {
            return { blocked: true, tileX: tx, tileY: ty };
          }
        }
      }
    }

    const bombCollision = this.checkBombCollision(box);
    if (bombCollision.blocked) {
      return bombCollision;
    }

    return { blocked: false };
  }

  getCurrentTile(player) {
    return {
      x: Math.floor(player.x / TILE_SIZE),
      y: Math.floor(player.y / TILE_SIZE),
    };
  }

  getTileCenter(tileX, tileY) {
    return {
      x: tileX * TILE_SIZE + TILE_SIZE / 2,
      y: tileY * TILE_SIZE + TILE_SIZE / 2,
    };
  }

  canEnterTile(tileX, tileY, ignorePlayerId = null) {
    if (tileX < 0 || tileX >= MAP_WIDTH || tileY < 0 || tileY >= MAP_HEIGHT) {
      return false;
    }
    if (!this.isWalkable(tileX, tileY)) {
      return false;
    }
    for (const bomb of this.bombs) {
      const bombTileX = Math.floor(bomb.x / TILE_SIZE);
      const bombTileY = Math.floor(bomb.y / TILE_SIZE);
      if (bombTileX === tileX && bombTileY === tileY) {
        return false;
      }
    }
    return true;
  }

  snapToTileCenter(player) {
    const tileX = Math.floor(player.x / TILE_SIZE);
    const tileY = Math.floor(player.y / TILE_SIZE);
    player.x = tileX * TILE_SIZE + TILE_SIZE / 2;
    player.y = tileY * TILE_SIZE + TILE_SIZE / 2;
    player.tileX = tileX;
    player.tileY = tileY;
  }

  updateSinglePlayer(player, dt) {
    if (!player.alive) return;

    const { direction, speed } = player;
    
    const currentTileX = Math.floor(player.x / TILE_SIZE);
    const currentTileY = Math.floor(player.y / TILE_SIZE);
    const tileCenterX = currentTileX * TILE_SIZE + TILE_SIZE / 2;
    const tileCenterY = currentTileY * TILE_SIZE + TILE_SIZE / 2;

    player.tileX = currentTileX;
    player.tileY = currentTileY;

    if (direction.x === 0 && direction.y === 0) {
      this.snapToTileCenter(player);
      return;
    }

    let moveX = 0;
    let moveY = 0;

    if (direction.x !== 0 && direction.y === 0) {
      player.y = tileCenterY;
      
      const targetTileX = direction.x > 0 ? currentTileX + 1 : currentTileX - 1;
      
      const distToCenter = Math.abs(player.x - tileCenterX);
      
      if (distToCenter < 1) {
        if (this.canEnterTile(targetTileX, currentTileY, player.id)) {
          const moveAmount = Math.min(speed, TILE_SIZE);
          moveX = direction.x * moveAmount;
        }
      } else {
        const toCenter = tileCenterX - player.x;
        const dist = Math.abs(toCenter);
        const moveAmount = Math.min(speed, dist);
        
        if (dist <= speed) {
          player.x = tileCenterX;
        } else {
          player.x += Math.sign(toCenter) * moveAmount;
        }
      }
    } else if (direction.y !== 0 && direction.x === 0) {
      player.x = tileCenterX;
      
      const targetTileY = direction.y > 0 ? currentTileY + 1 : currentTileY - 1;
      
      const distToCenter = Math.abs(player.y - tileCenterY);
      
      if (distToCenter < 1) {
        if (this.canEnterTile(currentTileX, targetTileY, player.id)) {
          const moveAmount = Math.min(speed, TILE_SIZE);
          moveY = direction.y * moveAmount;
        }
      } else {
        const toCenter = tileCenterY - player.y;
        const dist = Math.abs(toCenter);
        const moveAmount = Math.min(speed, dist);
        
        if (dist <= speed) {
          player.y = tileCenterY;
        } else {
          player.y += Math.sign(toCenter) * moveAmount;
        }
      }
    } else {
      this.snapToTileCenter(player);
      return;
    }

    if (moveX !== 0) {
      const newX = player.x + moveX;
      const newTileX = Math.floor((newX + TILE_SIZE / 2) / TILE_SIZE);
      
      if (direction.x > 0 && newTileX > currentTileX) {
        if (this.canEnterTile(newTileX, currentTileY, player.id)) {
          player.x = newX;
        } else {
          player.x = (currentTileX + 1) * TILE_SIZE - TILE_SIZE / 2;
        }
      } else if (direction.x < 0 && newTileX < currentTileX) {
        if (this.canEnterTile(newTileX, currentTileY, player.id)) {
          player.x = newX;
        } else {
          player.x = currentTileX * TILE_SIZE + TILE_SIZE / 2;
        }
      } else {
        player.x = newX;
      }
    }

    if (moveY !== 0) {
      const newY = player.y + moveY;
      const newTileY = Math.floor((newY + TILE_SIZE / 2) / TILE_SIZE);
      const newCurrentTileX = Math.floor(player.x / TILE_SIZE);
      
      if (direction.y > 0 && newTileY > currentTileY) {
        if (this.canEnterTile(newCurrentTileX, newTileY, player.id)) {
          player.y = newY;
        } else {
          player.y = (currentTileY + 1) * TILE_SIZE - TILE_SIZE / 2;
        }
      } else if (direction.y < 0 && newTileY < currentTileY) {
        if (this.canEnterTile(newCurrentTileX, newTileY, player.id)) {
          player.y = newY;
        } else {
          player.y = currentTileY * TILE_SIZE + TILE_SIZE / 2;
        }
      } else {
        player.y = newY;
      }
    }

    const minX = TILE_SIZE / 2;
    const maxX = (MAP_WIDTH - 1) * TILE_SIZE + TILE_SIZE / 2;
    const minY = TILE_SIZE / 2;
    const maxY = (MAP_HEIGHT - 1) * TILE_SIZE + TILE_SIZE / 2;

    player.x = Math.max(minX, Math.min(maxX, player.x));
    player.y = Math.max(minY, Math.min(maxY, player.y));

    this.checkItemPickup(player);
    this.checkPlayerExplosion(player);
  }

  updatePlayers(dt) {
    for (const player of this.players.values()) {
      this.updateSinglePlayer(player, dt);
    }
    for (const ai of this.ais.values()) {
      this.updateSinglePlayer(ai, dt);
    }

    this.checkGameOver();
  }

  checkItemPickup(player) {
    const playerTileX = Math.floor(player.x / TILE_SIZE);
    const playerTileY = Math.floor(player.y / TILE_SIZE);

    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      const itemTileX = Math.floor(item.x / TILE_SIZE);
      const itemTileY = Math.floor(item.y / TILE_SIZE);

      if (playerTileX === itemTileX && playerTileY === itemTileY) {
        this.applyItem(player, item);
        this.items.splice(i, 1);
      }
    }
  }

  applyItem(player, item) {
    switch (item.type) {
      case ITEM_TYPES.SPEED:
        player.speed = Math.min(player.speed + 1, 7);
        break;
      case ITEM_TYPES.BOMB:
        player.bombCount = Math.min(player.bombCount + 1, 5);
        break;
      case ITEM_TYPES.RANGE:
        player.bombRange = Math.min(player.bombRange + 1, 8);
        break;
      case ITEM_TYPES.PIERCE:
        player.hasPierce = true;
        break;
    }
  }

  decideAIDirection(ai) {
    const directions = [
      { x: 0, y: -1 },
      { x: 0, y: 1 },
      { x: -1, y: 0 },
      { x: 1, y: 0 },
    ];

    const currentTileX = Math.floor(ai.x / TILE_SIZE);
    const currentTileY = Math.floor(ai.y / TILE_SIZE);

    const validDirections = directions.filter((d) => {
      const targetX = currentTileX + d.x;
      const targetY = currentTileY + d.y;
      return this.canEnterTile(targetX, targetY, ai.id);
    });

    if (Math.random() < AI_CONFIG.IDLE_CHANCE) {
      ai.direction = { x: 0, y: 0 };
    } else if (validDirections.length > 0) {
      const dir = validDirections[Math.floor(Math.random() * validDirections.length)];
      ai.direction = dir;
    } else {
      ai.direction = { x: 0, y: 0 };
    }
  }

  updateAI(ai, dt) {
    if (!ai.alive) return;

    const now = Date.now();

    if (now >= ai.nextDirectionChangeTime) {
      this.decideAIDirection(ai);
      ai.nextDirectionChangeTime = now + this.randomInRange(
        AI_CONFIG.DIRECTION_CHANGE_INTERVAL.min,
        AI_CONFIG.DIRECTION_CHANGE_INTERVAL.max
      );
    }

    if (now >= ai.nextBombTime) {
      this.placeBombForAI(ai);
      ai.nextBombTime = now + this.randomInRange(
        AI_CONFIG.BOMB_PLACE_INTERVAL.min,
        AI_CONFIG.BOMB_PLACE_INTERVAL.max
      );
    }
  }

  updateAIs(dt) {
    for (const ai of this.ais.values()) {
      this.updateAI(ai, dt);
    }
  }

  getPlayerById(id) {
    let p = this.players.get(id);
    if (p) return p;
    return this.ais.get(id);
  }

  checkPlayerExplosion(player) {
    const playerTileX = Math.floor(player.x / TILE_SIZE);
    const playerTileY = Math.floor(player.y / TILE_SIZE);

    for (const explosion of this.explosions) {
      for (const tile of explosion.tiles) {
        if (tile.x === playerTileX && tile.y === playerTileY) {
          player.hp--;
          if (player.hp <= 0) {
            player.alive = false;
          }
          return;
        }
      }
    }
  }

  updateBombs(dt) {
    for (const bomb of this.bombs) {
      bomb.timer -= dt;
    }

    const timedOutIds = [];
    for (const bomb of this.bombs) {
      if (bomb.timer <= 0) {
        timedOutIds.push(bomb.id);
      }
    }

    for (const id of timedOutIds) {
      const bomb = this.bombs.find((b) => b.id === id);
      if (bomb) {
        this.triggerChainExplosions(bomb);
      }
    }
  }

  spawnItemAt(tileX, tileY) {
    if (Math.random() > 0.4) {
      const itemTypes = [ITEM_TYPES.SPEED, ITEM_TYPES.BOMB, ITEM_TYPES.RANGE, ITEM_TYPES.PIERCE];
      const itemType = itemTypes[Math.floor(Math.random() * itemTypes.length)];
      this.items.push({
        id: Date.now() + Math.random(),
        x: tileX * TILE_SIZE + TILE_SIZE / 2,
        y: tileY * TILE_SIZE + TILE_SIZE / 2,
        type: itemType,
      });
    }
  }

  findBombAtTile(tileX, tileY) {
    return this.bombs.find((b) => {
      const bx = Math.floor(b.x / TILE_SIZE);
      const by = Math.floor(b.y / TILE_SIZE);
      return bx === tileX && by === tileY;
    });
  }

  explodeBomb(bomb) {
    if (this.explodedBombIds.has(bomb.id)) {
      return [];
    }

    this.explodedBombIds.add(bomb.id);

    const centerX = Math.floor(bomb.x / TILE_SIZE);
    const centerY = Math.floor(bomb.y / TILE_SIZE);
    const range = bomb.range;
    const hasPierce = bomb.hasPierce || false;

    const explosionTiles = [{ x: centerX, y: centerY, direction: 'center' }];
    const chainBombs = [];

    const directions = [
      { dx: 0, dy: -1, name: 'up' },
      { dx: 0, dy: 1, name: 'down' },
      { dx: -1, dy: 0, name: 'left' },
      { dx: 1, dy: 0, name: 'right' },
    ];

    for (const dir of directions) {
      for (let i = 1; i <= range; i++) {
        const tileX = centerX + dir.dx * i;
        const tileY = centerY + dir.dy * i;

        if (tileX < 0 || tileX >= MAP_WIDTH || tileY < 0 || tileY >= MAP_HEIGHT) {
          break;
        }

        const tileType = this.map[tileY][tileX];

        if (tileType === TILE_TYPES.WALL) {
          break;
        }

        const isEdge = i === range;
        const dirName = isEdge ? dir.name + '_end' : dir.name + '_mid';
        explosionTiles.push({ x: tileX, y: tileY, direction: dirName });

        const bombAtPos = this.findBombAtTile(tileX, tileY);
        if (bombAtPos && !this.explodedBombIds.has(bombAtPos.id)) {
          chainBombs.push(bombAtPos);
        }

        if (tileType === TILE_TYPES.BRICK) {
          this.map[tileY][tileX] = TILE_TYPES.EMPTY;
          this.spawnItemAt(tileX, tileY);
          if (!hasPierce) {
            break;
          }
        }
      }
    }

    this.explosions.push({
      id: bomb.id,
      tiles: explosionTiles,
      timer: EXPLOSION_DURATION,
    });

    return chainBombs;
  }

  triggerChainExplosions(initialBomb) {
    this.explodedBombIds.clear();

    const chainQueue = [initialBomb];
    const processedBombs = new Set();

    while (chainQueue.length > 0) {
      const currentBomb = chainQueue.shift();
      
      if (processedBombs.has(currentBomb.id)) {
        continue;
      }
      processedBombs.add(currentBomb.id);

      const linkedBombs = this.explodeBomb(currentBomb);
      
      for (const linked of linkedBombs) {
        if (!processedBombs.has(linked.id)) {
          chainQueue.push(linked);
        }
      }
    }

    for (const bombId of processedBombs) {
      const idx = this.bombs.findIndex((b) => b.id === bombId);
      if (idx !== -1) {
        const bomb = this.bombs[idx];
        if (bomb.owner) {
          bomb.owner.placedBombs--;
        }
        this.bombs.splice(idx, 1);
      }
    }
  }

  updateExplosions(dt) {
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const explosion = this.explosions[i];
      explosion.timer -= dt;

      if (explosion.timer <= 0) {
        this.explosions.splice(i, 1);
      }
    }
  }

  checkGameOver() {
    if (this.gameOver) return;

    const aliveHumans = Array.from(this.players.values()).filter((p) => p.alive && !p.isAI);
    const aliveAIs = Array.from(this.ais.values()).filter((a) => a.alive);

    if (aliveHumans.length === 0) {
      this.gameOver = true;
      if (aliveAIs.length === 0) {
        this.outcome = GAME_OUTCOME.DRAW;
      } else {
        this.outcome = GAME_OUTCOME.LOSE;
      }
      this.winner = null;
    } else if (aliveAIs.length === 0 && this.ais.size > 0) {
      this.gameOver = true;
      this.outcome = GAME_OUTCOME.WIN;
      this.winner = aliveHumans[0]?.number || 1;
    }
  }

  tick() {
    const now = Date.now();
    const dt = now - this.lastTick;
    this.lastTick = now;

    this.updateAIs(dt);
    this.updatePlayers(dt);
    this.updateBombs(dt);
    this.updateExplosions(dt);
  }

  startGameLoop() {
    if (this.gameLoopId) return;

    this.lastTick = Date.now();
    this.gameLoopId = setInterval(() => {
      this.tick();
    }, GAME_TICK_INTERVAL);
  }

  stopGameLoop() {
    if (this.gameLoopId) {
      clearInterval(this.gameLoopId);
      this.gameLoopId = null;
    }
  }

  getGameState() {
    const allPlayers = [];
    
    for (const p of this.players.values()) {
      allPlayers.push({
        id: p.id,
        number: p.number,
        isAI: false,
        x: p.x,
        y: p.y,
        speed: p.speed,
        bombCount: p.bombCount,
        bombRange: p.bombRange,
        hp: p.hp,
        alive: p.alive,
        placedBombs: p.placedBombs,
        hasPierce: p.hasPierce,
      });
    }

    for (const a of this.ais.values()) {
      allPlayers.push({
        id: a.id,
        number: a.number,
        aiIndex: a.aiIndex,
        isAI: true,
        x: a.x,
        y: a.y,
        speed: a.speed,
        bombCount: a.bombCount,
        bombRange: a.bombRange,
        hp: a.hp,
        alive: a.alive,
        placedBombs: a.placedBombs,
        hasPierce: a.hasPierce,
      });
    }

    return {
      map: this.map,
      players: allPlayers,
      bombs: this.bombs.map((b) => ({
        id: b.id,
        x: b.x,
        y: b.y,
        timer: b.timer,
        range: b.range,
        hasPierce: b.hasPierce,
      })),
      explosions: this.explosions.map((e) => ({
        id: e.id,
        tiles: e.tiles,
        timer: e.timer,
      })),
      items: this.items.map((i) => ({
        id: i.id,
        x: i.x,
        y: i.y,
        type: i.type,
      })),
      gameOver: this.gameOver,
      winner: this.winner,
      outcome: this.outcome,
    };
  }
}

module.exports = Game;
