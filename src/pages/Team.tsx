import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from '../components/editor/Sidebar';
import { Pencil, Trash2 } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface TeamMember {
  id: string;
  first_name: string;
  last_name: string;
  job_title: string;
  photo_url: string;
}

export function Team() {
  const { id: projectId } = useParams();
  const [member, setMember] = useState({
    firstName: '',
    lastName: '',
    jobTitle: '',
    photoUrl: ''
  });
  const [isDragging, setIsDragging] = useState(false);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Récupérer les membres de l'équipe existants
  useEffect(() => {
    const fetchTeamMembers = async () => {
      if (!projectId) return;

      try {
        const { data, error: fetchError } = await supabase
          .from('team')
          .select('*')
          .eq('project_id', projectId)
          .order('created_at', { ascending: true });

        if (fetchError) throw fetchError;

        if (data) {
          setTeamMembers(data);
        }
      } catch (err) {
        console.error("Erreur lors de la récupération des membres de l'équipe :", err);
        setError("Échec du chargement des membres de l'équipe");
      }
    };

    fetchTeamMembers();
  }, [projectId]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      await handleFiles(Array.from(files));
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    await handleFiles(Array.from(files));
  };

  const handleFiles = async (files: File[]) => {
    const file = files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setMember(prev => ({ ...prev, photoUrl: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) return;

    setIsLoading(true);
    setError(null);

    try {
      if (editingId) {
        // Mettre à jour un membre de l'équipe existant
        const { error: updateError } = await supabase
          .from('team')
          .update({
            first_name: member.firstName,
            last_name: member.lastName,
            job_title: member.jobTitle,
            photo_url: member.photoUrl
          })
          .eq('id', editingId)
          .eq('project_id', projectId);

        if (updateError) throw updateError;

        setTeamMembers(teamMembers.map(m => 
          m.id === editingId 
            ? {
                ...m,
                first_name: member.firstName,
                last_name: member.lastName,
                job_title: member.jobTitle,
                job_title: member.jobTitle,
                photo_url: member.photoUrl
              }
            : m
        ));
      } else {
        // Créer un nouveau membre de l'équipe
        const { data, error: insertError } = await supabase
          .from('team')
          .insert({
            project_id: projectId,
            first_name: member.firstName,
            last_name: member.lastName,
            job_title: member.jobTitle,
            photo_url: member.photoUrl
          })
          .select()
          .single();

        if (insertError) throw insertError;

        if (data) {
          setTeamMembers([...teamMembers, data]);
        }
      }

      setMember({ firstName: '', lastName: '', jobTitle: '', photoUrl: '' });
      setEditingId(null);

      // Afficher un message de succès
      const successMessage = document.createElement('div');
      successMessage.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      successMessage.textContent = editingId ? "Membre de l'équipe mis à jour avec succès" : "Membre de l'équipe ajouté avec succès";
      document.body.appendChild(successMessage);
      setTimeout(() => successMessage.remove(), 3000);

    } catch (err) {
      console.error("Erreur lors de l'enregistrement du membre de l'équipe :", err);
      setError(err instanceof Error ? err.message : "Échec de l'enregistrement du membre de l'équipe");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (teamMember: TeamMember) => {
    setMember({
      firstName: teamMember.first_name,
      lastName: teamMember.last_name,
      jobTitle: teamMember.job_title,
      photoUrl: teamMember.photo_url
    });
    setEditingId(teamMember.id);
  };

  const handleDelete = async (id: string) => {
    if (!projectId) return;

    try {
      const { error: deleteError } = await supabase
        .from('team')
        .delete()
        .eq('id', id)
        .eq('project_id', projectId);

      if (deleteError) throw deleteError;

      setTeamMembers(teamMembers.filter(m => m.id !== id));

      // Afficher un message de succès
      const successMessage = document.createElement('div');
      successMessage.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      successMessage.textContent = "Membre de l'équipe supprimé avec succès";
      document.body.appendChild(successMessage);
      setTimeout(() => successMessage.remove(), 3000);

    } catch (err) {
      console.error("Erreur lors de la suppression du membre de l'équipe :", err);
      setError("Échec de la suppression du membre de l'équipe");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="ml-64 flex-1">
        <div className="bg-white border-b border-gray-200 p-6">
          <h1 className="text-3xl font-light text-gray-900">Équipe</h1>
        </div>

        <div className="p-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="mb-6">
              <p className="text-gray-600">
                Ajoutez les noms des membres de l'équipe associés au projet
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 mb-8">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prénom
                  </label>
                  <input
                    type="text"
                    value={member.firstName}
                    onChange={(e) => setMember({ ...member, firstName: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom
                  </label>
                  <input
                    type="text"
                    value={member.lastName}
                    onChange={(e) => setMember({ ...member, lastName: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Titre du poste
                </label>
                <input
                  type="text"
                  value={member.jobTitle}
                  onChange={(e) => setMember({ ...member, jobTitle: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Photo du membre de l'équipe
                </label>
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center ${
                    isDragging ? 'border-black bg-gray-50' : 'border-gray-300'
                  }`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                >
                  {member.photoUrl ? (
                    <div className="relative w-32 h-32 mx-auto">
                      <img
                        src={member.photoUrl}
                        alt="Membre de l'équipe"
                        className="w-full h-full object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => setMember(prev => ({ ...prev, photoUrl: '' }))}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="text-gray-400 mb-4">
                        <svg className="mx-auto h-12 w-12" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                          <path
                            d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="btn-primary"
                      >
                        Télécharger une photo
                      </button>
                      <p className="mt-2 text-sm text-gray-500">
                        ou faites glisser et déposez une image ici
                      </p>
                    </>
                  )}
                </div>
              </div>

              <button 
                type="submit" 
                className="btn-primary"
                disabled={isLoading}
              >
                {isLoading
                  ? (editingId ? 'Mise à jour...' : 'Ajout...')
                  : (editingId ? "Mettre à jour le membre de l'équipe" : "Ajouter un membre de l'équipe")
                }
              </button>
            </form>

            <div className="overflow-x-auto">
              {teamMembers.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>Aucun membre de l'équipe n'a encore été ajouté. Ajoutez votre premier membre d'équipe en utilisant le formulaire ci-dessus.</p>
                </div>
              ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nom
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Titre du poste
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {teamMembers.map((teamMember) => (
                    <tr key={teamMember.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {teamMember.photo_url ? (
                            <img
                              src={teamMember.photo_url}
                              alt={`${teamMember.first_name} ${teamMember.last_name}`}
                              className="w-10 h-10 rounded-full object-cover mr-3"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                              <span className="text-gray-500 font-medium">
                                {teamMember.first_name[0]}{teamMember.last_name[0]}
                              </span>
                            </div>
                          )}
                          <span>{teamMember.first_name} {teamMember.last_name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {teamMember.job_title}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(teamMember)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(teamMember.id)}
                            className="p-2 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}