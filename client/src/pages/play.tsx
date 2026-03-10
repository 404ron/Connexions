import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Shuffle, ArrowLeft, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGame } from "@/hooks/use-games";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type WordObj = {
  id: string;
  word: string;
  categoryIndex: number;
};

export default function PlayGame() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const { data: game, isLoading } = useGame(id);
  const { toast } = useToast();

  const [shuffled, setShuffled] = useState<WordObj[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [solvedCategories, setSolvedCategories] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [shake, setShake] = useState(false);
  
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (game && !hasInitialized.current) {
      const words = game.data.categories.flatMap((cat, catIdx) =>
        cat.words.map((w) => ({
          id: Math.random().toString(36).substr(2, 9),
          word: w,
          categoryIndex: catIdx,
        }))
      );
      setShuffled(words.sort(() => Math.random() - 0.5));
      hasInitialized.current = true;
    }
  }, [game]);

  const toggleWord = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleShuffle = () => {
    setShuffled((prev) => [...prev].sort(() => Math.random() - 0.5));
  };

  const handleSubmit = () => {
    if (selectedIds.length === 0) return;

    const selectedWordsObj = shuffled.filter((w) => selectedIds.includes(w.id));
    const selectedWordsLower = selectedWordsObj.map((w) => w.word.toLowerCase().trim()).sort();

    // Check if the selected words perfectly match the words of ANY unsolved category
    const matchedCategoryIndex = game!.data.categories.findIndex((cat, idx) => {
      if (solvedCategories.includes(idx)) return false;
      const catWordsLower = cat.words.map((w) => w.toLowerCase().trim()).sort();
      
      if (catWordsLower.length !== selectedWordsLower.length) return false;
      return catWordsLower.every((w, i) => w === selectedWordsLower[i]);
    });

    if (matchedCategoryIndex !== -1) {
      // Solved!
      const newSolved = [...solvedCategories, matchedCategoryIndex];
      setSolvedCategories(newSolved);
      setSelectedIds([]);

      // Win condition
      if (newSolved.length === game!.data.categories.length) {
        confetti({
          particleCount: 200,
          spread: 90,
          origin: { y: 0.6 },
          colors: game!.data.categories.map(c => c.color)
        });
      }
    } else {
      // Check for "One away"
      // A guess is "One away" if it matches 3 out of 4 words in any unsolved category
      // Or more generally, if (categoryWords.length - 1) words match
      const isOneAway = game!.data.categories.some((cat, idx) => {
        if (solvedCategories.includes(idx)) return false;
        const catWordsLower = cat.words.map((w) => w.toLowerCase().trim());
        const matches = selectedWordsLower.filter(w => catWordsLower.includes(w)).length;
        // Only trigger if exactly one word is wrong AND the total counts are similar
        return matches === catWordsLower.length - 1 && selectedWordsLower.length === catWordsLower.length;
      });

      // Mistake
      setMistakes((m) => m + 1);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      
      if (isOneAway) {
        toast({
          title: "One away!",
          description: "You're so close! Only one word is incorrect.",
        });
      } else {
        toast({
          title: "Not quite!",
          description: "That's not a correct connection.",
          variant: "destructive",
        });
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-500 font-medium animate-pulse">Loading puzzle...</p>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-display font-bold mb-4">Game not found</h2>
        <Link href="/">
          <Button variant="outline"><ArrowLeft className="w-4 h-4 mr-2" /> Back to Games</Button>
        </Link>
      </div>
    );
  }

  const isWon = solvedCategories.length === game.data.categories.length;

  return (
    <div className="max-w-4xl mx-auto flex flex-col min-h-[calc(100vh-8rem)]">
      <div className="text-center mb-8 md:mb-12">
        <h1 className="text-3xl md:text-4xl font-display font-black text-slate-900 mb-2">{game.title}</h1>
        {game.data.author && (
          <p className="text-slate-600 font-bold mb-2">By {game.data.author}</p>
        )}
        <p className="text-slate-500 font-medium">Create groups of exactly matching items.</p>
      </div>

      <div className="flex-1 w-full max-w-3xl mx-auto flex flex-col">
        {/* Solved Categories */}
        <div className="space-y-3 mb-3 w-full">
          <AnimatePresence>
            {solvedCategories.map((catIdx) => {
              const cat = game.data.categories[catIdx];
              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: -20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  key={catIdx}
                  className="w-full p-4 md:p-6 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm"
                  style={{ backgroundColor: cat.color }}
                >
                  <h3 className="font-display font-black uppercase tracking-widest text-slate-900 text-lg md:text-xl">
                    {cat.title}
                  </h3>
                  <p className="font-body text-slate-800 font-medium uppercase tracking-wider text-sm mt-1">
                    {cat.words.join(", ")}
                  </p>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Unsolved Words Grid */}
        <motion.div
          layout
          className={cn(
            "grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 w-full mb-12",
            shake && "animate-[shake_0.5s_ease-in-out]"
          )}
        >
          <AnimatePresence>
            {shuffled.map((item) => {
              if (solvedCategories.includes(item.categoryIndex)) return null;
              
              const isSelected = selectedIds.includes(item.id);
              
              return (
                <motion.button
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  key={item.id}
                  onClick={() => toggleWord(item.id)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  className={cn(
                    "relative aspect-[2/1] sm:aspect-square flex items-center justify-center p-3 text-center rounded-2xl cursor-pointer transition-all duration-200 border-2 shadow-sm font-bold uppercase tracking-wider text-sm md:text-base select-none",
                    isSelected
                      ? "bg-slate-800 text-white border-slate-800 shadow-md"
                      : "bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                  )}
                >
                  <span className="break-words line-clamp-3">{item.word}</span>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Controls */}
        {!isWon ? (
          <div className="mt-auto pb-8 flex flex-col items-center">
            <div className="flex items-center gap-2 mb-6">
              <span className="text-slate-500 font-medium">Mistakes made:</span>
              <div className="flex gap-1">
                <span className="font-bold text-slate-800 text-lg leading-none">{mistakes}</span>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button
                variant="outline"
                size="lg"
                onClick={handleShuffle}
                className="rounded-full px-6 font-bold"
              >
                <Shuffle className="w-4 h-4 mr-2" /> Shuffle
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => setSelectedIds([])}
                disabled={selectedIds.length === 0}
                className="rounded-full px-6 font-bold"
              >
                Deselect All
              </Button>
              <Button
                size="lg"
                onClick={handleSubmit}
                disabled={selectedIds.length === 0}
                className={cn(
                  "rounded-full px-10 font-bold transition-all duration-300",
                  selectedIds.length > 0 ? "shadow-lg shadow-primary/20 hover:-translate-y-1" : ""
                )}
              >
                Submit
              </Button>
            </div>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 text-center bg-white p-8 rounded-3xl border border-slate-200 shadow-xl"
          >
            <h2 className="text-4xl font-display font-black text-slate-900 mb-4">Brilliant!</h2>
            <p className="text-lg text-slate-600 mb-8 font-medium">You found all the connections perfectly.</p>
            <div className="flex justify-center gap-4">
              <Link href="/">
                <Button variant="outline" size="lg" className="rounded-full font-bold">
                  Play More Games
                </Button>
              </Link>
              <Button size="lg" className="rounded-full font-bold" onClick={() => window.location.reload()}>
                <RotateCcw className="w-4 h-4 mr-2" /> Play Again
              </Button>
            </div>
          </motion.div>
        )}
      </div>
      
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          50% { transform: translateX(5px); }
          75% { transform: translateX(-5px); }
        }
      `}</style>
    </div>
  );
}
