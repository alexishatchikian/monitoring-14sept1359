import React from 'react';
import { useAuthStore } from '../../store/authStore';
import { PlayCircle, PlusCircle, Settings, Globe, UserCircle } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export function Header() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const location = useLocation();

  const isMonitoring = location.pathname === '/monitoring';

  const handleAddProject = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate('/add-project');
  };

  const handleWebsiteClick = () => {
    navigate('/monitoring');
  };

  return (
    <div
      className={`backdrop-blur-xl ${
        isMonitoring ? 'bg-transparent border-b-0' : 'bg-white/30 border-b border-white/20'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col space-y-2">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-extralight text-gray-900">
                Bonjour
              </h1>
              <p className="text-sm text-gray-500 mt-1 font-light">Initiative Développement</p>
              <p className="text-sm text-gray-500 mt-1 font-light">Bienvenue dans votre espace administrateur</p>
              <p className="text-sm text-gray-500 mt-1 font-light">{user?.email}</p>
            </div>
            <div className="flex space-x-4">
              <button 
                onClick={handleWebsiteClick}
                className="px-6 py-3 backdrop-blur-xl bg-white/30 border border-white/20 rounded-lg hover:bg-white/40 transition-all duration-200 flex items-center"
              >
                <Globe className="mr-2 h-5 w-5" />
                Site Web
              </button>
              <button 
                onClick={() => navigate('/tutorial')}
                className="px-6 py-3 backdrop-blur-xl bg-white/30 border border-white/20 rounded-lg hover:bg-white/40 transition-all duration-200 flex items-center"
              >
                <PlayCircle className="mr-2 h-5 w-5" />
                Voir le tutoriel
              </button>
              <button 
                onClick={handleAddProject}
                className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition-all duration-200 flex items-center"
              >
                <PlusCircle className="mr-2 h-5 w-5" />
                Ajouter un projet
              </button>
              <button 
                onClick={() => navigate('/profile')}
                className="px-6 py-3 backdrop-blur-xl bg-white/30 border border-white/20 rounded-lg hover:bg-white/40 transition-all duration-200 flex items-center"
              >
                <UserCircle className="mr-2 h-5 w-5" />
                Profil
              </button>
              <button 
                onClick={() => navigate('/settings')}
                className="p-2 hover:bg-white/40 rounded-lg transition-all duration-200"
              >
                <Settings className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}