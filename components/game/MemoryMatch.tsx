"use client";

import { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { Brain, RotateCcw } from "lucide-react";

const ICONS = ["React", "JS", "TS", "HTML", "CSS", "Git", "Node", "DB"];

type Card = {
  id: number;
  icon: string;
  isFlipped: boolean;
  isMatched: boolean;
};

export function MemoryMatch() {
  const [cards, setCards] = useState<Card[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [bestScore, setBestScore] = useState<number | null>(null);
  const [isWon, setIsWon] = useState(false);

  // Initialize game
  const initGame = () => {
    const deck = [...ICONS, ...ICONS]
      .sort(() => Math.random() - 0.5)
      .map((icon, index) => ({
        id: index,
        icon,
        isFlipped: false,
        isMatched: false,
      }));
    setCards(deck);
    setFlipped([]);
    setMoves(0);
    setMatches(0);
    setIsWon(false);
  };

  useEffect(() => {
    initGame();
    const saved = localStorage.getItem("ymba_memory_best");
    if (saved) setBestScore(parseInt(saved));
  }, []);

  const handleCardClick = (index: number) => {
    if (flipped.length === 2 || cards[index].isFlipped || cards[index].isMatched) return;

    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);

    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = newFlipped;
      
      if (cards[first].icon === cards[second].icon) {
        // Match
        setTimeout(() => {
          const matchedCards = [...cards];
          matchedCards[first].isMatched = true;
          matchedCards[second].isMatched = true;
          setCards(matchedCards);
          setFlipped([]);
          setMatches(m => m + 1);
        }, 500);
      } else {
        // No match
        setTimeout(() => {
          const resetCards = [...cards];
          resetCards[first].isFlipped = false;
          resetCards[second].isFlipped = false;
          setCards(resetCards);
          setFlipped([]);
        }, 800);
      }
    }
  };

  useEffect(() => {
    if (matches === ICONS.length && matches > 0) {
      setIsWon(true);
      
      // Confetti
      const duration = 3000;
      const end = Date.now() + duration;
      const frame = () => {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#EEFEB7', '#F59553', '#FFEFE2']
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#EEFEB7', '#F59553', '#FFEFE2']
        });
        if (Date.now() < end) requestAnimationFrame(frame);
      };
      frame();

      // Save best score
      if (bestScore === null || moves < bestScore) {
        setBestScore(moves);
        localStorage.setItem("ymba_memory_best", moves.toString());
      }
    }
  }, [matches, moves, bestScore]);

  return (
    <div className="bg-card border border-border rounded-3xl p-6 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <Brain className="text-orange" size={24} />
          <h2 className="text-xl font-bold text-foreground">Brain Break</h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted">Moves: <span className="font-bold text-foreground">{moves}</span></p>
          <p className="text-xs text-muted">Best: <span className="font-bold text-foreground">{bestScore ?? "-"}</span></p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-6">
        {cards.map((card, index) => (
          <button
            key={card.id}
            onClick={() => handleCardClick(index)}
            className={`aspect-square rounded-xl flex items-center justify-center text-xs font-bold transition-all duration-300 ${
              card.isFlipped || card.isMatched
              ? "bg-lime text-[#111110]"
              : "bg-background border-2 border-border text-transparent hover:border-lime"
            }`}
          >
            {card.isFlipped || card.isMatched ? card.icon : "?"}
          </button>
        ))}
      </div>

      {isWon && (
        <div className="text-center p-4 bg-lime/20 rounded-xl mb-4">
          <p className="text-foreground font-bold">🎉 You Won!</p>
          <p className="text-sm text-muted">Completed in {moves} moves.</p>
        </div>
      )}

      <button
        onClick={initGame}
        className="w-full py-2 bg-background border border-border rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:bg-peach transition-colors"
      >
        <RotateCcw size={16} /> Restart Game
      </button>
    </div>
  );
}