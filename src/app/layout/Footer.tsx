export default function Footer() {
  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-4 text-center text-xs text-slate-400 dark:text-slate-500 transition-colors">
      <div className="max-w-6xl mx-auto px-4">
        Nexa Finances &copy; {new Date().getFullYear()} &bull; Gestão Financeira Pessoal
      </div>
    </footer>
  );
}
