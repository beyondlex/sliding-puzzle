import React, { useState, useRef } from "react";
import { render, Text, Box, DOMElement } from "ink";
import { useInput } from "ink";
import { MouseProvider, useOnMouseClick } from "@zenobius/ink-mouse";
import { GameEngine } from "./game";
import { type Difficulty } from "./types";

const App = () => {
  const [engine, setEngine] = useState<GameEngine>(new GameEngine(3));
  const [isWon, setIsWon] = useState(false);
  const [cursor, setCursor] = useState({ r: 0, c: 0 });
  const [key, setKey] = useState(0);

  const cellRefs = useRef<(React.RefObject<DOMElement | null>)[][]>([]);

  const resetRefs = () => {
    cellRefs.current = [];
  };

  const getRef = (r: number, c: number): React.RefObject<DOMElement | null> => {
    if (!cellRefs.current[r]) {
      cellRefs.current[r] = [];
    }
    if (!cellRefs.current[r][c]) {
      cellRefs.current[r][c] = React.createRef<DOMElement>();
    }
    return cellRefs.current[r][c];
  };

  const handleMove = (r: number, c: number) => {
    if (engine.tryMove(r, c)) {
      const updatedEngine = Object.assign(Object.create(Object.getPrototypeOf(engine)), engine);
      setEngine(updatedEngine);
      if (updatedEngine.checkWin()) {
        setIsWon(true);
      }
    }
  };

  const Cell = ({ r, c, value }: { r: number; c: number; value: number | null }) => {
    const ref = getRef(r, c);
    const isEmpty = value === null;
    const isCursor = cursor.r === r && cursor.c === c;
    
    const bgColor = isCursor ? "green" : (isEmpty ? "white" : "blue");
    const textColor = isEmpty ? "gray" : "black";

    useOnMouseClick(ref, (event) => {
      if (event && !isEmpty) {
        handleMove(r, c);
      }
    });

    return (
      <Box
        ref={ref}
        borderColor={isCursor ? "yellow" : "white"}
        backgroundColor={bgColor}
        paddingX={3}
        paddingY={1}
      >
        <Text color={textColor}>
          {isEmpty
              ? (engine.size > 3 ? "  "  : " ")
              : engine.size > 3
                ? value.toString().padStart(2, '0')
                : value.toString()}
        </Text>
      </Box>
    );
  };

  useInput((input, key) => {
    if (isWon) {
      if (key.upArrow || key.downArrow || key.leftArrow || key.rightArrow
        || input === 'j'
        || input === 'k'
        || input === 'l'
        || input === 'h'
      ) {
        resetRefs();
        const newSize: Difficulty = engine.size === 3 ? 4 : 3;
        setEngine(new GameEngine(newSize));
        setIsWon(false);
        setCursor({ r: 0, c: 0 });
        setKey(k => k + 1);
      }
      return;
    }

    if (input === "1") {
      if (engine.size !== 3) {
        resetRefs();
        setEngine(new GameEngine(3));
        setIsWon(false);
        setCursor({ r: 0, c: 0 });
        setKey(k => k + 1);
      }
    } else if (input === "2") {
      if (engine.size !== 4) {
        resetRefs();
        setEngine(new GameEngine(4));
        setIsWon(false);
        setCursor({ r: 0, c: 0 });
        setKey(k => k + 1);
      }
    }

    if (key.upArrow || input === 'k') setCursor(prev => ({ r: Math.max(0, prev.r - 1), c: prev.c }));
    else if (key.downArrow || input === 'j') setCursor(prev => ({ r: Math.min(engine.size - 1, prev.r + 1), c: prev.c }));
    else if (key.leftArrow || input === 'h') setCursor(prev => ({ r: prev.r, c: Math.max(0, prev.c - 1) }));
    else if (key.rightArrow || input === 'l') setCursor(prev => ({ r: prev.r, c: Math.min(engine.size - 1, prev.c + 1) }));
    else if (input === ' ') {
      handleMove(cursor.r, cursor.c);
    }
  });

  return (
    <MouseProvider key={key}>
      <Box flexDirection="column" alignItems="center" justifyContent="center">
        <Box flexDirection="row" alignItems="center">
          <Text color="cyan" bold> Huarongdao TUI </Text>
          <Text> | </Text>
          <Text color="yellow" bold> {engine.size}x{engine.size} </Text>
        </Box>
        
        <Box flexDirection="column" marginTop={1} borderStyle="round" borderColor="white">
          {engine.board.map((row, r) => (
            <Box key={`row-${r}`} flexDirection="row">
              {row.map((cell, c) => (
                <Cell key={`cell-${r}-${c}`} r={r} c={c} value={cell} />
              ))}
            </Box>
          ))}
        </Box>

        <Box marginTop={1} flexDirection="column" alignItems="center">
          <Text>Moves: {engine.moves}</Text>
          <Text dimColor>
            [1] 3x3  [2] 4x4 | Arrows: Move | Space: Click to swap
          </Text>
        </Box>

        {isWon && (
          <Box marginTop={1} paddingX={2} borderStyle="single" borderColor="green">
            <Text color="green" bold> 🏆 YOU WIN! 🏆 </Text>
          </Box>
        )}
      </Box>
    </MouseProvider>
  );
};

render(<App />);
