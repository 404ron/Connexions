import { Link } from "wouter";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Play, Plus, Grid2X2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGames } from "@/hooks/use-games";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: games, isLoading } = useGames();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="space-y-12"
    >
      <section className="text-center max-w-2xl mx-auto py-8 md:py-16">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 text-primary text-sm font-semibold tracking-wide uppercase mb-6"
        >
          <Grid2X2 className="w-4 h-4" />
          <span>Word Grouping Challenge</span>
        </motion.div>
        <h1 className="text-5xl md:text-6xl font-display font-black mb-6 leading-tight text-slate-900">
          Group words that share a common thread.
        </h1>
        <p className="text-lg md:text-xl text-slate-600 mb-10">
          Play hundreds of custom puzzles created by the community, or build your own fiendishly clever categories.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/build">
            <Button size="lg" className="rounded-full px-8 text-base h-14 shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 w-full sm:w-auto">
              <Plus className="w-5 h-5 mr-2" /> Create Custom Game
            </Button>
          </Link>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-display font-bold text-slate-900">Community Games</h2>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-48 rounded-2xl" />
            ))}
          </div>
        ) : games && games.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {games.map((game, i) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={`/play/${game.id}`}>
                  <Card className="h-full cursor-pointer overflow-hidden border border-border/50 bg-white hover:border-primary/30 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                    <CardContent className="p-6 h-full flex flex-col">
                      <div className="flex-1">
                        <h3 className="font-display font-bold text-2xl mb-1 text-slate-900 group-hover:text-primary transition-colors line-clamp-2">
                          {game.title}
                        </h3>
                        {game.data.author && (
                          <p className="text-slate-600 font-bold text-sm mb-2 italic">by {game.data.author}</p>
                        )}
                        <p className="text-slate-500 font-medium text-sm">
                          {game.data.categories.length} Categories
                        </p>
                      </div>
                      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                        <span className="text-xs text-slate-400 font-medium">
                          {format(new Date(game.createdAt || Date.now()), "MMM d, yyyy")}
                        </span>
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                          <Play className="w-4 h-4 ml-0.5" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
            <Grid2X2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-display font-bold text-slate-900 mb-2">No games yet</h3>
            <p className="text-slate-500 mb-6">Be the first to create a custom connections game!</p>
            <Link href="/build">
              <Button variant="outline" className="rounded-full">Create a Game</Button>
            </Link>
          </div>
        )}
      </section>
    </motion.div>
  );
}
