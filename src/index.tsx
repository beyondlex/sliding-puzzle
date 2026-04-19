import React, { useState, useEffect } from "react";
import { render, Text, Box } from "ink";
import { useInput } from "ink";
import { GameEngine } from "./game";
import { type Difficulty } from "./types";

const DEBUG = true;

const Cell = ({ r, c, value, cursor, engineSize }: {
  r: number;
  c: number;
  value: number | null;
  cursor: { r: number; c: number };
  engineSize: number;
}) => {
  const isEmpty = value === null;
  const isCursor = cursor.r === r && cursor.c === c;
  
  const bgColor = isCursor ? "green" : (isEmpty ? "white" : "blue");
  const textColor = isEmpty ? "gray" : "black";

  return (
    <Box
      borderColor={isCursor ? "yellow" : "white"}
      backgroundColor={bgColor}
      paddingX={3}
      paddingY={1}
    >
      <Text color={textColor}>
        {isEmpty
            ? (engineSize > 3 ? "  "  : " ")
            : engineSize > 3
              ? value.toString().padStart(2, '0')
              : value.toString()}
      </Text>
    </Box>
  );
};

const App = () => {
  const [engine, setEngine] = useState<GameEngine>(new GameEngine(3));
  const [isWon, setIsWon] = useState(false);
  const [cursor, setCursor] = useState({ r: 0, c: 0 });
  const [debugClick, setDebugClick] = useState("");
  const [key, setKey] = useState(0);

  useEffect(() => {
    process.stdout.write('\x1b[?1000h\x1b[?1003h');
    
    const handleMouse = (data: Buffer) => {
      const str = data.toString();
      const match = str.match(/\[<0;(\d+);(\d+)M/);
      if (match) {
        const x = parseInt(match[1]) - 1;
        const y = parseInt(match[2]) - 1;
        setDebugClick(`Click at (${x},${y})`);
        
        const cellWidth = 5;
        const cellHeight = 3;
        const boardStartX = 32;
        const boardStartY = 4;
        const c = Math.floor((x - boardStartX) / cellWidth);
        const r = Math.floor((y - boardStartY) / cellHeight);
        setDebugClick(`Click at (${x},${y}) -> cell (${r},${c})`);
        
        if (r >= 0 && r < engine.size && c >= 0 && c < engine.size) {
          if (engine.tryMove(r, c)) {
            const updatedEngine = Object.assign(Object.create(Object.getPrototypeOf(engine)), engine);
            setEngine(updatedEngine);
            if (updatedEngine.checkWin()) {
              setIsWon(true);
            }
          }
        }
      }
    };

    process.stdin.on('data', handleMouse);
    
    return () => {
      process.stdout.write('\x1b[?1000l\x1b[?1003l');
      process.stdin.off('data', handleMouse);
    };
  }, [engine]);

  useInput((input, key) => {
    if (isWon) {
      if (key.upArrow || key.downArrow || key.leftArrow || key.rightArrow
        || input === 'j' || input === 'k' || input === 'l' || input === 'h'
      ) {
        setKey(k => k + 1);
        const newSize: Difficulty = engine.size === 3 ? 4 : 3;
        setEngine(new GameEngine(newSize));
        setIsWon(false);
        setCursor({ r: 0, c: 0 });
      }
      return;
    }

    if (input === "1") {
      if (engine.size !== 3) {
        setKey(k => k + 1);
        setEngine(new GameEngine(3));
        setIsWon(false);
        setCursor({ r: 0, c: 0 });
      }
    } else if (input === "2") {
      if (engine.size !== 4) {
        setKey(k => k + 1);
        setEngine(new GameEngine(4));
        setIsWon(false);
        setCursor({ r: 0, c: 0 });
      }
    }

    if (key.upArrow || input === 'k') setCursor(prev => ({ r: Math.max(0, prev.r - 1), c: prev.c }));
    else if (key.downArrow || input === 'j') setCursor(prev => ({ r: Math.min(engine.size - 1, prev.r + 1), c: prev.c }));
    else if (key.leftArrow || input === 'h') setCursor(prev => ({ r: prev.r, c: Math.max(0, prev.c - 1) }));
    else if (key.rightArrow || input === 'l') setCursor(prev => ({ r: prev.r, c: Math.min(engine.size - 1, prev.c + 1) }));
    else if (input === ' ') {
      if (engine.tryMove(cursor.r, cursor.c)) {
        const updatedEngine = Object.assign(Object.create(Object.getPrototypeOf(engine)), engine);
        setEngine(updatedEngine);
        if (updatedEngine.checkWin()) {
          setIsWon(true);
        }
      }
    }
  });

  return (
    <Box key={key} flexDirection="column" alignItems="center" justifyContent="center">
      <Box flexDirection="row" alignItems="center">
        <Text color="cyan" bold> Huarongdao TUI </Text>
        <Text> | </Text>
        <Text color="yellow" bold> {engine.size}x{engine.size} </Text>
      </Box>
      
      <Box flexDirection="column" marginTop={1} borderStyle="round" borderColor="white">
        {engine.board.map((row, r) => (
          <Box key={`row-${r}`} flexDirection="row">
            {row.map((cell, c) => (
              <Cell 
                key={`cell-${r}-${c}`} 
                r={r} 
                c={c} 
                value={cell}
                cursor={cursor}
                engineSize={engine.size}
              />
            ))}
          </Box>
        ))}
      </Box>

      <Box marginTop={1} flexDirection="column" alignItems="center">
        <Text>Moves: {engine.moves}</Text>
        {DEBUG && <Text color="gray" dimColor>{debugClick || "Click a number to move"}</Text>}
        <Text dimColor>
          [1] 3x3  [2] 4x4 | Arrows: Move | Space/Click: Swap
        </Text>
      </Box>

      {isWon && (
        <Box marginTop={1} paddingX={2} borderStyle="single" borderColor="green">
          <Text color="green" bold> YOU WIN! </Text>
        </Box>
      )}
    </Box>
  );
};

render(<App />);