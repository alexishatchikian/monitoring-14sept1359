import React, { useState, useRef, useEffect } from 'react';
import { Sidebar } from '../components/editor/Sidebar';
import { Pencil, Trash2, PieChart, Activity, Users, Image, Upload, Heart, Star, Zap, Trophy, Target, Lightbulb, Flag, Rocket } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface DataPoint {
  id?: string;
  title: string;
  description: string;
  type: 'pie' | 'progress' | 'pictogram' | 'image';
  value?: number;
  imageFile?: File;
  imageUrl?: string;
  pictogram?: {
    icon: string;
    color: string;
  };
}

const pictogramOptions = [
  { icon: Heart, label: 'Cœur' },
  { icon: Star, label: 'Étoile' },
  { icon: Zap, label: 'Énergie' },
  { icon: Trophy, label: 'Trophée' },
  { icon: Target, label: 'Cible' },
  { icon: Lightbulb, label: 'Idée' },
  { icon: Flag, label: 'Drapeau' },
  { icon: Rocket, label: 'Croissance' },
];

const colorOptions = [
  { value: '#000000', label: 'Noir' },
  { value: '#EF4444', label: 'Rouge' },
  { value: '#F59E0B', label: 'Orange' },
  { value: '#10B981', label: 'Vert' },
  { value: '#3B82F6', label: 'Bleu' },
  { value: '#6366F1', label: 'Indigo' },
  { value: '#8B5CF6', label: 'Violet' },
  { value: '#EC4899', label: 'Rose' },
];

export function DataViz2() {
  const { id: projectId } = useParams();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [vizType, setVizType] = useState<'pie' | 'progress' | 'pictogram' | 'image'>('pie');
  const [value, setValue] = useState('0');
  const [selectedPictogram, setSelectedPictogram] = useState<typeof pictogramOptions[0]>();
  const [selectedColor, setSelectedColor] = useState(colorOptions[0]);
  const [dataPoint, setDataPoint] = useState<DataPoint | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const numericValue = parseFloat(value.replace(',', '.')) || 0;

  useEffect(() => {
    const fetchData = async () => {
      if (!projectId) return;

      try {
        const { data, error: fetchError } = await supabase
          .from('projects')
          .select('dv2_titre, dv2_vizualisation_type, dv2_value, dv2_nom_icon, image_dv2, dv2_short_description')
          .eq('id', projectId)
          .single();

        if (fetchError) throw fetchError;

        if (data && data.dv2_titre) {
          setDataPoint({
            title: data.dv2_titre,
            description: data.dv2_short_description || '',
            type: data.dv2_vizualisation_type as any,
            value: data.dv2_value,
            imageUrl: data.image_dv2,
            pictogram: data.dv2_nom_icon ? {
              icon: data.dv2_nom_icon,
              color: selectedColor.value
            } : undefined
          });
          
          // Set form values
          setTitle(data.dv2_titre);
          setDescription(data.dv2_short_description || '');
          setVizType(data.dv2_vizualisation_type as any);
          if (data.dv2_value !== null && data.dv2_value !== undefined)
            setValue(data.dv2_value.toString().replace('.', ','));
          if (data.dv2_nom_icon) {
            setSelectedPictogram(pictogramOptions.find(p => p.label === data.dv2_nom_icon));
          }
        }
        } catch (err) {
          console.error('Erreur lors du chargement de la visualisation :', err);
          setError("Échec du chargement des données de visualisation");
        }
    };

    fetchData();
  }, [projectId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) return;

    setIsLoading(true);
    setError(null);

    try {
      const updateData: any = {
        dv2_titre: title,
        dv2_vizualisation_type: vizType,
        dv2_value: vizType === 'pictogram' ? null : numericValue,
        dv2_nom_icon: vizType === 'pictogram' ? selectedPictogram?.label : null,
        image_dv2: null,
        dv2_short_description: description
      };

      // Handle image upload
      if (vizType === 'image' && dataPoint?.imageUrl) {
        updateData.image_dv2 = dataPoint.imageUrl;
      }

      const { error: updateError } = await supabase
        .from('projects')
        .update(updateData)
        .eq('id', projectId);

      if (updateError) throw updateError;

      setDataPoint({
        title,
        description,
        type: vizType,
        value: vizType === 'pictogram' ? undefined : numericValue,
        pictogram: vizType === 'pictogram' ? {
          icon: selectedPictogram?.label || '',
          color: selectedColor.value
        } : undefined,
        imageUrl: vizType === 'image' ? dataPoint?.imageUrl : undefined
      });

        // Afficher un message de succès
        const successMessage = document.createElement('div');
        successMessage.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
        successMessage.textContent = 'Visualisation enregistrée avec succès';
        document.body.appendChild(successMessage);
        setTimeout(() => successMessage.remove(), 3000);

      } catch (err) {
        console.error("Erreur lors de l'enregistrement de la visualisation :", err);
        setError("Échec de l'enregistrement de la visualisation");
      } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      handleFiles(Array.from(files));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    handleFiles(Array.from(files));
  };

  const handleFiles = (files: File[]) => {
    const file = files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const url = e.target?.result as string;
        setDataPoint({
          title,
          description,
          type: 'image',
          imageUrl: url
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const renderPieChart = (value: number) => {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const progress = ((100 - value) / 100) * circumference;

    return (
      <div className="relative w-32 h-32 flex items-center justify-center">
        <svg className="transform -rotate-90 w-32 h-32">
          <circle
            className="text-gray-200"
            strokeWidth="8"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx="64"
            cy="64"
          />
          <circle
            className="text-black"
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={progress}
            strokeLinecap="round"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx="64"
            cy="64"
          />
        </svg>
        <span className="absolute text-xl font-medium">{value}%</span>
      </div>
    );
  };

  const renderProgressBar = (value: number) => (
    <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
      <div 
        className="h-full bg-black transition-all duration-300"
        style={{ width: `${value}%` }}
      />
    </div>
  );

  const renderPictogram = (iconName: string, color: string) => {
    const IconComponent = pictogramOptions.find(p => p.label === iconName)?.icon;
    if (!IconComponent) return null;
    
    return <IconComponent className="h-12 w-12" style={{ color }} />;
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="ml-64 flex-1">
        <div className="bg-white border-b border-gray-200 p-6">
          <h1 className="text-3xl font-light text-gray-900">Visualisation de données 2</h1>
        </div>
        
        <div className="p-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="mb-6">
              <p className="text-gray-600">
                Créez une dataviz percutante qui offre une vue d'ensemble claire de l'avancement de votre projet d'un seul coup d'œil
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 mb-8">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Titre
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
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type de visualisation
                </label>
                <div className="grid grid-cols-4 gap-4">
                  <button
                    type="button"
                    onClick={() => setVizType('pie')}
                    className={`p-4 border rounded-lg flex flex-col items-center ${
                      vizType === 'pie' ? 'border-black bg-gray-50' : 'border-gray-200'
                    }`}
                  >
                    <PieChart className="h-6 w-6 mb-2" />
                    <span>Diagramme circulaire</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVizType('progress')}
                    className={`p-4 border rounded-lg flex flex-col items-center ${
                      vizType === 'progress' ? 'border-black bg-gray-50' : 'border-gray-200'
                    }`}
                  >
                    <Activity className="h-6 w-6 mb-2" />
                    <span>Barre de progression</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVizType('pictogram')}
                    className={`p-4 border rounded-lg flex flex-col items-center ${
                      vizType === 'pictogram' ? 'border-black bg-gray-50' : 'border-gray-200'
                    }`}
                  >
                    <Users className="h-6 w-6 mb-2" />
                    <span>Graphique pictogramme</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVizType('image')}
                    className={`p-4 border rounded-lg flex flex-col items-center ${
                      vizType === 'image' ? 'border-black bg-gray-50' : 'border-gray-200'
                    }`}
                  >
                    <Image className="h-6 w-6 mb-2" />
                    <span>Image personnalisée</span>
                  </button>
                </div>
              </div>

              {vizType === 'pictogram' ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Sélectionner une icône
                    </label>
                    <div className="grid grid-cols-4 gap-4">
                      {pictogramOptions.map((option) => {
                        const Icon = option.icon;
                        return (
                          <button
                            key={option.label}
                            type="button"
                            onClick={() => setSelectedPictogram(option)}
                            className={`p-4 border rounded-lg flex flex-col items-center ${
                              selectedPictogram?.label === option.label ? 'border-black bg-gray-50' : 'border-gray-200'
                            }`}
                          >
                            <Icon 
                              className="h-6 w-6 mb-2"
                              style={{ color: selectedColor.value }}
                            />
                            <span className="text-sm">{option.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Couleur de l'icône
                    </label>
                    <div className="grid grid-cols-8 gap-2">
                      {colorOptions.map((color) => (
                        <button
                          key={color.value}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          className={`w-8 h-8 rounded-full border-2 ${
                            selectedColor.value === color.value ? 'border-black' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: color.value }}
                        />
                      ))}
                    </div>
                  </div>
                </>
              ) : vizType === 'image' ? (
                <div>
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
                        Sélectionner une image
                      </span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    <p className="text-sm text-gray-500 mt-2">
                      ou glissez-déposez votre image ici
                    </p>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Valeur (0-100)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    pattern="[0-9]*[.,]?[0-9]*"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="input-field"
                    required
                  />
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Aperçu
                    </label>
                    <div className="p-4 border rounded-lg">
                      {vizType === 'pie' && renderPieChart(numericValue)}
                      {vizType === 'progress' && renderProgressBar(numericValue)}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Courte description de l'indicateur
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <button 
                type="submit" 
                className="btn-primary"
                disabled={isLoading}
              >
                {isLoading ? 'Enregistrement...' : (title ? 'Mettre à jour la visualisation' : 'Ajouter une visualisation')}
              </button>
            </form>

            {dataPoint && (
              <div className="bg-white rounded-lg border p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-medium">{dataPoint.title}</h3>
                    <p className="text-sm text-gray-600">{dataPoint.description}</p>
                  </div>
                </div>
                <div className="flex justify-center items-center min-h-[120px]">
                  {dataPoint.type === 'pie' && renderPieChart(dataPoint.value || 0)}
                  {dataPoint.type === 'progress' && renderProgressBar(dataPoint.value || 0)}
                  {dataPoint.type === 'pictogram' && dataPoint.pictogram && (
                    <div className="flex justify-center">
                      {renderPictogram(dataPoint.pictogram.icon, dataPoint.pictogram.color)}
                    </div>
                  )}
                  {dataPoint.type === 'image' && dataPoint.imageUrl && (
                    <img
                      src={dataPoint.imageUrl}
                      alt={dataPoint.title}
                      className="max-h-32 object-contain"
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}