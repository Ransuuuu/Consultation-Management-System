import { useNavigate } from "react-router";
import { AlertCircle } from "lucide-react";

export function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden">
      {/* Glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-green-500/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-lime-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      
      <div className="text-center relative z-10">
        <AlertCircle className="w-32 h-32 mx-auto text-green-400 mb-6 animate-pulse drop-shadow-[0_0_30px_rgba(34,197,94,0.8)]" />
        <h1 className="text-6xl mb-4 text-transparent bg-clip-text bg-gradient-to-r from-lime-400 to-green-400 font-black">
          404
        </h1>
        <p className="text-2xl text-green-400 mb-8">Page Not Found</p>
        <p className="text-green-400/60 mb-8">The page you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/')}
          className="px-8 py-4 bg-gradient-to-r from-lime-500 to-green-500 text-black rounded-xl hover:from-lime-400 hover:to-green-400 transition font-bold shadow-2xl shadow-green-500/50"
        >
          Go Home
        </button>
      </div>
    </div>
  );
}