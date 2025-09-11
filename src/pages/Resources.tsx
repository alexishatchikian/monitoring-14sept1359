import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from '../components/editor/Sidebar';
import { Pencil, Trash2, Upload } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface Resource {
  id: string;
  title_resource: string;
  file_data: string;
  file_name: string;
}

export function Resources() {
  const { id: projectId } = useParams();
  const [title, setTitle] = useState('');
  const [fileData, setFileData] = useState('');
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [resources, setResources] = useState<Resource[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFileUploading, setIsFileUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFetching, setIsFetching] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch existing resources
  useEffect(() => {
    const fetchResources = async () => {
      if (!projectId) return;
      setIsFetching(true);

      try {
        const { data, error: fetchError } = await supabase
          .from('resources')
          .select('*')
          .eq('project_id', projectId)
          .order('created_at', { ascending: true });

        if (fetchError) throw fetchError;

        if (data) {
          setResources(data);
        }
      } catch (err) {
        console.error('Error fetching resources:', err);
        setError("Échec du chargement des ressources");
      } finally {
        setIsFetching(false);
      }
    };

    fetchResources();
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

  const handleFileValidation = (file: File): boolean => {
    // Maximum file size (10MB)
    const maxSize = 10 * 1024 * 1024;
    
    if (file.size > maxSize) {
      setError("La taille du fichier doit être inférieure à 10 Mo");
      return false;
    }
    
    // List of allowed file types
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      'text/csv'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      setError("Type de fichier invalide. Veuillez téléverser un document (PDF, Word, Excel, PowerPoint, etc.)");
      return false;
    }
    
    return true;
  };

  const handleFiles = async (files: File[]) => {
    const file = files[0];
    if (file && handleFileValidation(file)) {
      setIsFileUploading(true);
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setFileData(base64);
        setFileName(file.name);
        setIsFileUploading(false);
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
        // Update existing resource
        const { error: updateError } = await supabase
          .from('resources')
          .update({
            title_resource: title,
            file_data: fileData,
            file_name: fileName
          })
          .eq('id', editingId)
          .eq('project_id', projectId);

        if (updateError) throw updateError;

        setResources(resources.map(r => 
          r.id === editingId 
            ? { ...r, title_resource: title, file_data: fileData, file_name: fileName }
            : r
        ));
      } else {
        // Create new resource
        const { data, error: insertError } = await supabase
          .from('resources')
          .insert({
            project_id: projectId,
            title_resource: title,
            file_data: fileData,
            file_name: fileName
          })
          .select()
          .single();

        if (insertError) throw insertError;

        if (data) {
          setResources([...resources, data]);
        }
      }

      setTitle('');
      setFileData('');
      setFileName('');
      setEditingId(null);
    } catch (err) {
      console.error('Error saving resource:', err);
        setError("Échec de l'enregistrement de la ressource");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (resource: Resource) => {
    setTitle(resource.title_resource);
    setFileData(resource.file_data);
    setFileName(resource.file_name);
    setEditingId(resource.id);
  };

  const handleDelete = async (id: string) => {
    if (!projectId) return;

    try {
      const { error: deleteError } = await supabase
        .from('resources')
        .delete()
        .eq('id', id)
        .eq('project_id', projectId);

      if (deleteError) throw deleteError;

      setResources(resources.filter(r => r.id !== id));
    } catch (err) {
      console.error('Error deleting resource:', err);
      setError("Échec de la suppression de la ressource");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="ml-64 flex-1">
        <div className="bg-white border-b border-gray-200 p-6">
          <h1 className="text-3xl font-light text-gray-900">Ressources</h1>
        </div>
        
        <div className="p-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="mb-6">
              <p className="text-gray-600">
                Ajoutez les ressources liées au projet que vous jugez pertinentes. Par exemple, elles peuvent inclure :
              </p>
              <ul className="mt-2 list-disc list-inside text-gray-500 space-y-1">
                <li>Rapports intermédiaires</li>
                <li>Bulletins d'information</li>
                <li>Brochures</li>
              </ul>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 mb-8">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Titre de la ressource
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="file-upload">
                  Téléverser le fichier de la ressource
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
                    {isFileUploading || isLoading ? (
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <div className="h-6 w-6 border-2 border-gray-300 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-sm text-gray-500">Téléversement du fichier...</p>
                      </div>
                    ) : fileName ? (
                      <div className="flex items-center justify-center space-x-2">
                        <span className="text-gray-600">{fileName}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setFileData('');
                            setFileName('');
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          ×
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                        <input
                          ref={fileInputRef}
                          type="file"
                          onChange={handleFileChange}
                          className="hidden"
                          required={!editingId}
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="btn-primary"
                        >
                          Sélectionner un fichier
                        </button>
                        <p className="mt-2 text-sm text-gray-500">
                          ou faites glisser et déposez votre fichier ici
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          Taille maximale du fichier : 10 Mo. Formats pris en charge : PDF, Word, Excel, PowerPoint, Texte, CSV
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
                    : (editingId ? 'Mettre à jour la ressource' : 'Ajouter la ressource')
                  }
              </button>
            </form>

            <div className="overflow-x-auto">
              {isFetching ? (
                <div className="flex justify-center py-8">
                  <div className="h-8 w-8 border-4 border-gray-300 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : resources.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>Aucune ressource n'a encore été ajoutée. Ajoutez votre première ressource en utilisant le formulaire ci-dessus.</p>
                </div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Titre
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fichier
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {resources.map((resource) => (
                      <tr key={resource.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {resource.title_resource}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <a
                            href={resource.file_data}
                            download={resource.file_name}
                            className="text-blue-600 hover:text-blue-800 hover:underline"
                          >
                            {resource.file_name}
                          </a>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleEdit(resource)}
                              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(resource.id)}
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