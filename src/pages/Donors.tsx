import React, { useState, useRef, useEffect } from 'react';
import { Sidebar } from '../components/editor/Sidebar';
import { Upload, Trash2 } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export function Donors() {
  const { id: projectId } = useParams();
  const [images, setImages] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchImages = async () => {
      if (!projectId) return;

      try {
        const { data, error: fetchError } = await supabase
          .from('projects')
          .select('images')
          .eq('id', projectId)
          .single();

        if (fetchError) throw fetchError;
        if (data?.images) {
          setImages(data.images);
        }
      } catch (err) {
        console.error('Error fetching images:', err);
        setError('Échec du chargement des images');
      }
    };

    fetchImages();
  }, [projectId]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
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
    if (!projectId) return;

    setIsLoading(true);
    setError(null);

    try {
      const newImages = [...images];

      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;

        // Upload file to Supabase Storage
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).slice(2)}.${fileExt}`;
        const filePath = `${projectId}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('project-images')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('project-images')
          .getPublicUrl(filePath);

        newImages.push(publicUrl);
      }

      // Update project with new images
      const { error: updateError } = await supabase
        .from('projects')
        .update({ images: newImages })
        .eq('id', projectId);

      if (updateError) throw updateError;

      setImages(newImages);

      // Show success message
      const successMessage = document.createElement('div');
      successMessage.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      successMessage.textContent = 'Images téléversées avec succès';
      document.body.appendChild(successMessage);
      setTimeout(() => successMessage.remove(), 3000);

    } catch (err) {
      console.error('Error uploading images:', err);
      setError('Échec du téléversement des images');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (index: number) => {
    if (!projectId) return;

    try {
      // Extract filename from URL
      const imageUrl = images[index];
      const filePath = imageUrl.split('/').pop();
      
      if (filePath) {
        // Delete from storage
        const { error: deleteError } = await supabase.storage
          .from('project-images')
          .remove([`${projectId}/${filePath}`]);

        if (deleteError) throw deleteError;
      }

      const newImages = images.filter((_, i) => i !== index);
      const { error: updateError } = await supabase
        .from('projects')
        .update({ images: newImages })
        .eq('id', projectId);

      if (updateError) throw updateError;

      setImages(newImages);

      // Show success message
      const successMessage = document.createElement('div');
      successMessage.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      successMessage.textContent = 'Image supprimée avec succès';
      document.body.appendChild(successMessage);
      setTimeout(() => successMessage.remove(), 3000);

    } catch (err) {
      console.error('Error deleting image:', err);
      setError("Échec de la suppression de l'image");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="ml-64 flex-1">
        <div className="bg-white border-b border-gray-200 p-6">
            <h1 className="text-3xl font-light text-gray-900">Donateurs</h1>
        </div>
        
        <div className="p-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="mb-6">
              <p className="text-gray-600">
                  Téléversez des photos des donateurs et des soutiens du projet
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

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
              <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <label className="block">
                <span className="btn-primary inline-block cursor-pointer">
                    {isLoading ? 'Téléversement...' : 'Sélectionner des fichiers'}
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={isLoading}
                />
              </label>
              <p className="text-sm text-gray-500 mt-2">
                  ou glissez-déposez vos images ici
              </p>
            </div>

            <div className="mt-8">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {images.map((image, index) => (
                  <div
                    key={index}
                    className="relative group rounded-lg overflow-hidden border border-gray-200"
                  >
                    <img
                      src={image}
                        alt={`Donateur ${index + 1}`}
                      className="w-full aspect-square object-cover"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200">
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button
                          onClick={() => handleDelete(index)}
                          className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}