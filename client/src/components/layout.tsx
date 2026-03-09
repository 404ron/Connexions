import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col relative">
      <header className="border-b border-border bg-white/80 backdrop-blur-md sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="group flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-display font-black text-xl leading-none group-hover:scale-105 transition-transform duration-200">
              C
            </div>
            <span className="font-display font-black text-xl tracking-tighter hidden sm:inline-block">
              CONNEXIONS
            </span>
          </Link>
          <Link href="/build">
            <Button 
              className="font-display font-bold uppercase tracking-wider text-xs rounded-full px-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              Build Game
            </Button>
          </Link>
        </div>
      </header>
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {children}
      </main>
      <footer className="border-t border-border bg-white/50 backdrop-blur-md mt-12 py-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm text-slate-500">
            Made by <a href="https://github.com/404ron/Connexions" target="_blank" rel="noopener noreferrer" className="font-semibold text-slate-700 hover:text-primary transition-colors underline decoration-dotted underline-offset-4">.404ron</a> on Discord
          </p>
        </div>
      </footer>
    </div>
  );
}
