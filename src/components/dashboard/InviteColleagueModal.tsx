import React from 'react';
import { X, Copy, UserPlus } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface InviteColleagueModalProps {
  isOpen: boolean;
  onClose: () => void;
  organizationNumber: string;
}

export function InviteColleagueModal({ isOpen, onClose, organizationNumber }: InviteColleagueModalProps) {
  if (!isOpen) return null;

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(organizationNumber);
    // Show a temporary success message
    const successMessage = document.createElement('div');
    successMessage.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
    successMessage.textContent = 'Code d\'inscription copié dans le presse-papiers';
    document.body.appendChild(successMessage);
    setTimeout(() => successMessage.remove(), 3000);
  };

  const handleCreateAccount = async (e: React.FormEvent) => { 
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            organization_id: '19e61ab1-9eae-42e6-a00d-c989237bd32b'
          }
        }
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Échec de la création du compte utilisateur');

      // Show success message
      const successMessage = document.createElement('div');
      successMessage.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      successMessage.textContent = 'Compte créé avec succès';
      document.body.appendChild(successMessage);
      setTimeout(() => successMessage.remove(), 3000);

      // Reset form
      setEmail('');
      setPassword('');
      onClose();
    } catch (err) {
      console.error('Error creating account:', err);
      const errorMessage = err instanceof Error ? err.message : 'Échec de la création du compte';
      setError(`${errorMessage}. Si cela persiste, veuillez contacter le support.`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="h-5 w-5 text-gray-500" />
        </button>

        <div className="mb-8">
          <h2 className="text-xl font-medium mb-2">Inviter un collègue</h2>
          <p className="text-gray-600">
            Créez un compte pour que votre collègue puisse rejoindre votre organisation.
          </p>
        </div>

        <form onSubmit={handleCreateAccount} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Adresse e-mail
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mot de passe
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
              minLength={6}
            />
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-900 transition-colors flex items-center"
              disabled={isLoading}
            >
              <UserPlus className="h-4 w-4 mr-2" />
              {isLoading ? 'Création...' : 'Créer un compte'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}