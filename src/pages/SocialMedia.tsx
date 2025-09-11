import React, { useState, useEffect } from 'react';
import { Sidebar } from '../components/editor/Sidebar';
import { Share2 } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export function SocialMedia() {
  const { id: projectId } = useParams();
  const [keyword, setKeyword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchKeyword = async () => {
      if (!projectId) return;

      try {
        const { data, error: fetchError } = await supabase
          .from('projects')
          .select('mot-rs')
          .eq('id', projectId)
          .single();

        if (fetchError) throw fetchError;

        if (data && data['mot-rs']) {
          setKeyword(data['mot-rs']);
        }
      } catch (err) {
        console.error('Erreur lors du chargement du mot-clé :', err);
        setError("Impossible de charger le mot-clé");
      }
    };

    fetchKeyword();
  }, [projectId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) return;

    setIsLoading(true);
    setError(null);

    try {
      const { error: updateError } = await supabase
        .from('projects')
        .update({ 'mot-rs': keyword })
        .eq('id', projectId);

      if (updateError) throw updateError;

      // Show success message
      const successMessage = document.createElement('div');
      successMessage.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      successMessage.textContent = 'Mot-clé enregistré avec succès';
      document.body.appendChild(successMessage);
      setTimeout(() => successMessage.remove(), 3000);

    } catch (err) {
      console.error("Erreur lors de l'enregistrement du mot-clé :", err);
      setError("Impossible d'enregistrer le mot-clé");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="ml-64 flex-1">
        <div className="bg-white border-b border-gray-200 p-6">
          <h1 className="text-3xl font-light text-gray-900">Réseaux sociaux</h1>
        </div>
        
        <div className="p-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="mb-6">
              <p className="text-gray-600">
                Ajoutez un mot-clé qui vous permettra de filtrer toutes les publications des réseaux sociaux en fonction de ce mot-clé et il sera affiché sur le tableau de bord de votre projet
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mots-clés
                </label>
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="input-field"
                  placeholder="Entrez des mots-clés pour filtrer les publications des réseaux sociaux"
                />
              </div>

              <button 
                type="submit" 
                className="btn-primary flex items-center"
                disabled={isLoading}
              >
                <Share2 className="h-5 w-5 mr-2" />
                {isLoading ? 'Enregistrement...' : 'Enregistrer le mot-clé'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}