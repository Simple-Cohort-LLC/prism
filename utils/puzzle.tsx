type Direction = [number, number];
export type Grid = (string | null)[][];

export const createWordSearch = (words: string[], difficulty: number): Grid => {
  if (words.length !== difficulty) throw new Error(`Need exactly ${difficulty} words`);

  const gridSize = 12;
  const grid: Grid = Array(gridSize).fill(null).map(() => Array(gridSize).fill(null));
  
  const directions: Direction[] = [
    [0, 1],
    [1, 0],
    [1, 1],
    [-1, 1],
  ];
  
  for (const word of words) {
    let placed = false;
    for (let attempts = 0; attempts < 100; attempts++) {
      const direction = directions[Math.floor(Math.random() * directions.length)];
      const x = Math.floor(Math.random() * gridSize);
      const y = Math.floor(Math.random() * gridSize);
      
      if (canPlaceWord(grid, word, x, y, direction, gridSize)) {
        placeWord(grid, word, x, y, direction);
        placed = true;
        break;
      }
    }
    if (!placed) throw new Error(`Could not place word: ${word}`);
  }
  
  for (let i = 0; i < gridSize; i++) {
    for (let j = 0; j < gridSize; j++) {
      if (grid[i][j] === null) {
        grid[i][j] = String.fromCharCode(65 + Math.floor(Math.random() * 26));
      }
    }
  }
  
  return grid;
};

const canPlaceWord = (
  grid: Grid,
  word: string,
  x: number,
  y: number,
  direction: Direction,
  size: number
): boolean => {
  const [dx, dy] = direction;
  const length = word.length;
  
  if (x + dx * (length - 1) >= size || x + dx * (length - 1) < 0) return false;
  if (y + dy * (length - 1) >= size || y + dy * (length - 1) < 0) return false;
  
  for (let i = 0; i < length; i++) {
    const currX = x + dx * i;
    const currY = y + dy * i;
    if (grid[currX][currY] && grid[currX][currY] !== word[i]) return false;
  }
  
  return true;
};

const placeWord = (
  grid: Grid,
  word: string,
  x: number,
  y: number,
  direction: Direction
): void => {
  const [dx, dy] = direction;
  [...word].forEach((char, i) => {
    grid[x + dx * i][y + dy * i] = char;
  });
};