import React, { useEffect, useState } from 'react';
import { useProjectStore } from '../../store/projectStore';
import { Eye, Pencil, Trash2, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { calculateProjectProgress } from '../../utils/projectProgress.ts';
import { supabase } from '../../lib/supabase';
import { InviteColleagueModal } from './InviteColleagueModal';
import { useAuthStore } from '../../store/authStore';

export function ProjectList() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [organizationLogo, setOrganizationLogo] = useState<string | null>(null);
  const projects = useProjectStore((state) => state.projects);
  const setProjects = useProjectStore((state) => state.setProjects);
  const deleteProject = useProjectStore((state) => state.deleteProject);
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  const [orgNumber, setOrgNumber] = useState<string | null>(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  useEffect(() => {
    const fetchOrgNumber = async () => {
      if (!user?.organizationId) return;
    
      try {
        const { data, error } = await supabase
          .from('organisations')
          .select('number')
          .eq('id', '19e61ab1-9eae-42e6-a00d-c989237bd32b')
          .maybeSingle();
    
        if (error) throw error;
        if (data) {
          setOrgNumber(data.number);
        }
      } catch (err) {
        console.error('Error fetching organization number:', err);
      }
    };

    fetchOrgNumber();
  }, [user?.organizationId]);

  useEffect(() => {
    const fetchOrganizationData = async () => {
      // Définir directement le logo sans requête Supabase
      setOrganizationLogo("//c5ceaa4e16cfaa43c4e175e2d8739333.cdn.bubble.io/f1745919871208x834959280769949300/ID_LOGO_couleur_carre%CC%81_FB.jpg");
    };

    fetchOrganizationData();
  }, [user?.organizationId]);

  useEffect(() => {
    const fetchProjects = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }

      try {
        const { data, error: supabaseError } = await supabase
          .from('projects')
          .select('*')
          .eq('organization_id', '19e61ab1-9eae-42e6-a00d-c989237bd32b');

        if (supabaseError) throw supabaseError;

        // Handle case where no projects are found
        const formattedProjects = (data || []).map(project => ({
          id: project.id,
          name: project.title,
          progress: calculateProjectProgress(project),
          status: project.is_online ? 'online' : 'offline',
          logo: "//c5ceaa4e16cfaa43c4e175e2d8739333.cdn.bubble.io/f1745919871208x834959280769949300/ID_LOGO_couleur_carre%CC%81_FB.jpg"
        }));
        
        setProjects(formattedProjects);
      } catch (err) {
        console.error('Error fetching projects:', err);
        setError('Échec du chargement des projets');
      } finally {
        setIsLoading(false);
      }
    };
  
    fetchProjects();
  }, [user, setProjects, organizationLogo]);

  const handleDelete = async (id: string) => {
    try {
      const { error: supabaseError } = await supabase
        .from('projects')
        .delete()
        .eq('id', id)
        .eq('organization_id', '19e61ab1-9eae-42e6-a00d-c989237bd32b');
  
      if (supabaseError) throw supabaseError;
  
      deleteProject(id);
    } catch (err) {
      console.error('Error deleting project:', err);
      setError('Échec de la suppression du projet');
    }
  };

  if (isLoading) {
    return (
      <div className="mt-12 flex justify-center">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-48"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-xl border border-gray-200 p-6 h-64"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-12 text-center">
        <p className="text-red-600">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-4 btn-primary"
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="mt-12">
      <div className="flex flex-col space-y-8">
        <div className="backdrop-blur-xl bg-white/30 rounded-2xl border border-white/20 p-6">
          <button 
            onClick={() => setIsInviteModalOpen(true)}
            className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition-all duration-200 flex items-center"
          >
            <UserPlus className="mr-2 h-5 w-5" />
            Inviter un collègue à rejoindre l'organisation
          </button>
        </div>
        
        {orgNumber && (
          <InviteColleagueModal
            isOpen={isInviteModalOpen}
            onClose={() => setIsInviteModalOpen(false)}
            organizationNumber={orgNumber}
          />
        )}
        
        <div>
          <h2 className="text-2xl font-extralight mb-8">Projets Initiative Développement de {user?.organizationName}</h2>
          {projects.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
              <p className="text-gray-600">Aucun projet pour l'instant. Cliquez sur « Ajouter un projet » pour créer votre premier projet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {projects
              .map((project) => (

                <div
                  key={project.id}
                  className="group backdrop-blur-xl bg-white/30 rounded-2xl border border-white/20 overflow-hidden hover:shadow-lg transition-all duration-300"
                >
                  <div className="aspect-video w-full overflow-hidden">
                    <img
                      src={project.logo}
                      alt={project.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-medium">{project.name}</h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs ${
                          project.status === 'online'
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gray-50 text-gray-700'
                        }`}
                      >
                        {project.status === 'online' ? 'En ligne' : 'Hors ligne'}
                      </span>
                    </div>
                    <div className="mb-6">
                      <div className="w-full bg-gray-100 rounded-full h-1">
                        <div
                          className="bg-black h-1 rounded-full transition-all duration-300"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-500 mt-2">
                        {project.progress}% terminé
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                      <button 
                        className="p-2 hover:bg-gray-50 rounded-lg transition-colors"
                        onClick={() => navigate(`/project/${project.id}/edit`)}
                      >
                        <Pencil size={18} />
                      </button>
                      <button 
                        className="p-2 hover:bg-gray-50 rounded-lg transition-colors"
                        onClick={() => navigate(`/project/${project.id}`)}
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                        onClick={() => handleDelete(project.id)}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}