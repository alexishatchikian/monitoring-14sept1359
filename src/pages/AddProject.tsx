import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useProjectStore } from '../store/projectStore';
import { supabase } from '../lib/supabase';
import { ArrowLeft } from 'lucide-react';

export function AddProject() {
  const [title, setTitle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const user = useAuthStore(state => state.user);
  const addProject = useProjectStore(state => state.addProject);
  const navigate = useNavigate();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.organizationId) {
      setError('Organization information is missing');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: supabaseError } = await supabase
        .from('projects')
        .insert([
          { 
            title,
            user_id: user.id,
            organization_id: '19e61ab1-9eae-42e6-a00d-c989237bd32b'
          }
        ])
        .select()
        .single();

      if (supabaseError) throw supabaseError;

      if (data) {
        addProject({
          id: data.id,
          name: data.title,
          progress: 0,
          status: 'offline',
          logo: 'https://images.unsplash.com/photo-1636819488537-a9b1e5680b1a?w=800&auto=format&fit=crop&q=60'
        });
        
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Error creating project:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while creating the project');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E9E9E9] relative">
      <div className="absolute inset-0">
        <img 
          src="//c5ceaa4e16cfaa43c4e175e2d8739333.cdn.bubble.io/f1746520780728x935469771053896400/image.png" 
          alt="Background" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/10" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-12">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-8 backdrop-blur-xl bg-white/30 px-4 py-2 rounded-full transition-all duration-300"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          <span className="text-sm font-light">Back to Dashboard</span>
        </button>

        <div className="backdrop-blur-xl bg-white/70 rounded-3xl p-8 shadow-lg border border-white/20">
          <h1 className="text-3xl font-extralight text-gray-900 mb-8">Create New Project</h1>
          
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-white/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
                placeholder="Enter project title"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition-all duration-200 flex items-center justify-center"
              disabled={isLoading}
            >
              {isLoading ? 'Creating...' : 'Create Project'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}