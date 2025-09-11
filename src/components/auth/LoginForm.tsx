import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { SignUpModal } from './SignUpModal';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // Validate email format
      if (!email.includes('@')) {
        throw new Error('Veuillez saisir une adresse e-mail valide');
      }

      // Validate password length
      if (password.length < 6) {
        throw new Error('Le mot de passe doit contenir au moins 6 caractères');
      }

      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      // If it's a demo mode error, show a helpful message
      if (err instanceof Error && err.message.includes('Demo mode')) {
        setError('This is a demo version. Supabase database is not configured. Please set up your own Supabase instance to use authentication.');
        return;
      }
      
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Adresse e-mail ou mot de passe invalide';
      setError(message);
      console.error('Erreur de connexion :', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoAccess = () => {
    // For demo purposes, allow access without authentication
    setError(null);
    setIsLoading(true);
    
    // Simulate demo login
    setTimeout(() => {
      navigate('/monitoring');
      setIsLoading(false);
    }, 1000);
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleDemoLogin = async () => {
    setError(null);
    setIsLoading(true);

    try {
      const demoEmail = 'demo@demo.com';
      const demoPassword = 'demo123456';

      await login(demoEmail, demoPassword);
      navigate('/dashboard');
    } catch (err) {
      console.error('Erreur de connexion de la démo :', err);
      setError('Identifiants de connexion invalides. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-[#E9E9E9]">
      {/* Animated background circles */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src="https://af394c170e9ffeadce0ce4575f7674d3.cdn.bubble.io/f1687958760340x540867982441213500/27295710_l_normal_none.png"
          alt="Arrière-plan"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-white/60" />
      </div>

      {/* iOS 7 style thin translucent bars */}
      <div className="fixed top-0 inset-x-0 h-[1px] bg-white/20 z-10" />
      <div className="fixed bottom-0 inset-x-0 h-[1px] bg-white/20 z-10" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <div className="flex-1 flex items-center justify-center w-full max-w-md mx-auto px-4">
          <div className="w-full backdrop-blur-xl bg-white/30 rounded-3xl p-12 border border-white/20">
            <div className="text-center mb-12">
              <LogIn className="mx-auto h-12 w-12 text-gray-900" />
              <h2 className="mt-6 text-[2rem] font-extralight tracking-tight text-gray-800">
                Bienvenue sur
                <span className="relative block">
                  <span className="font-light text-gray-900">Initiative Développement</span>
                </span>
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Adresse e-mail
                </label>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-3 bg-white/50 border border-white/30 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mot de passe
                </label>
                <input
                  type="password"
                  required
                  className="w-full px-4 py-3 bg-white/50 border border-white/30 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}

              <div className="space-y-4">
                <button 
                  type="submit" 
                  className="group relative overflow-hidden w-full px-6 py-3 rounded-full bg-gradient-to-b from-gray-900 to-black text-white font-light transition-all duration-300 hover:opacity-90 active:opacity-100"
                  disabled={isLoading}
                >
                  <div className="relative flex items-center justify-center">
                    <span className="tracking-wide">{isLoading ? 'Connexion en cours...' : 'Se connecter'}</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setIsSignUpOpen(true)}
                  className="w-full px-6 py-3 border border-black/10 rounded-full hover:bg-white/50 transition-colors duration-200 font-light"
                >
                  Créer un compte
                </button>

                <button
                  type="button"
                  onClick={handleDemoAccess}
                  className="w-full px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors duration-200 font-light"
                  disabled={isLoading}
                >
                  {isLoading ? 'Accès en cours...' : 'Accès démo (sans authentification)'}
                </button>
              </div>
            </form>

            
          </div>
        </div>
      </div>

      <SignUpModal
        isOpen={isSignUpOpen}
        onClose={() => setIsSignUpOpen(false)}
      />
    </div>
  );
}