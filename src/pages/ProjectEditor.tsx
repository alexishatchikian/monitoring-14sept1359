import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/editor/Sidebar';
import Toggle from 'react-toggle';
import Select from 'react-select';
import DatePicker from 'react-datepicker';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { ChatAssistant } from '../components/ChatAssistant';
import 'react-datepicker/dist/react-datepicker.css';
import 'react-toggle/style.css';

const statusOptions = [
  { value: 'just_started', label: 'Débuté' },
  { value: 'in_progress', label: 'En cours' },
  { value: 'completed', label: 'Terminé' }
];

const countries = [
  { value: 'af', label: 'Afghanistan' },
  { value: 'al', label: 'Albania' },
  { value: 'dz', label: 'Algeria' },
  { value: 'ad', label: 'Andorra' },
  { value: 'ao', label: 'Angola' },
  { value: 'ag', label: 'Antigua and Barbuda' },
  { value: 'ar', label: 'Argentina' },
  { value: 'am', label: 'Armenia' },
  { value: 'au', label: 'Australia' },
  { value: 'at', label: 'Austria' },
  { value: 'az', label: 'Azerbaijan' },
  { value: 'bs', label: 'Bahamas' },
  { value: 'bh', label: 'Bahrain' },
  { value: 'bd', label: 'Bangladesh' },
  { value: 'bb', label: 'Barbados' },
  { value: 'by', label: 'Belarus' },
  { value: 'be', label: 'Belgium' },
  { value: 'bz', label: 'Belize' },
  { value: 'bj', label: 'Benin' },
  { value: 'bt', label: 'Bhutan' },
  { value: 'bo', label: 'Bolivia' },
  { value: 'ba', label: 'Bosnia and Herzegovina' },
  { value: 'bw', label: 'Botswana' },
  { value: 'br', label: 'Brazil' },
  { value: 'bn', label: 'Brunei' },
  { value: 'bg', label: 'Bulgaria' },
  { value: 'bf', label: 'Burkina Faso' },
  { value: 'bi', label: 'Burundi' },
  { value: 'cv', label: 'Cabo Verde' },
  { value: 'kh', label: 'Cambodia' },
  { value: 'cm', label: 'Cameroon' },
  { value: 'ca', label: 'Canada' },
  { value: 'cf', label: 'Central African Republic' },
  { value: 'td', label: 'Chad' },
  { value: 'cl', label: 'Chile' },
  { value: 'cn', label: 'China' },
  { value: 'co', label: 'Colombia' },
  { value: 'km', label: 'Comoros' },
  { value: 'cg', label: 'Congo' },
  { value: 'cd', label: 'Congo, Democratic Republic of the' },
  { value: 'cr', label: 'Costa Rica' },
  { value: 'ci', label: 'Côte d\'Ivoire' },
  { value: 'hr', label: 'Croatia' },
  { value: 'cu', label: 'Cuba' },
  { value: 'cy', label: 'Cyprus' },
  { value: 'cz', label: 'Czech Republic' },
  { value: 'dk', label: 'Denmark' },
  { value: 'dj', label: 'Djibouti' },
  { value: 'dm', label: 'Dominica' },
  { value: 'do', label: 'Dominican Republic' },
  { value: 'ec', label: 'Ecuador' },
  { value: 'eg', label: 'Egypt' },
  { value: 'sv', label: 'El Salvador' },
  { value: 'gq', label: 'Equatorial Guinea' },
  { value: 'er', label: 'Eritrea' },
  { value: 'ee', label: 'Estonia' },
  { value: 'sz', label: 'Eswatini' },
  { value: 'et', label: 'Ethiopia' },
  { value: 'fj', label: 'Fiji' },
  { value: 'fi', label: 'Finland' },
  { value: 'fr', label: 'France' },
  { value: 'ga', label: 'Gabon' },
  { value: 'gm', label: 'Gambia' },
  { value: 'ge', label: 'Georgia' },
  { value: 'de', label: 'Germany' },
  { value: 'gh', label: 'Ghana' },
  { value: 'gr', label: 'Greece' },
  { value: 'gd', label: 'Grenada' },
  { value: 'gt', label: 'Guatemala' },
  { value: 'gn', label: 'Guinea' },
  { value: 'gw', label: 'Guinea-Bissau' },
  { value: 'gy', label: 'Guyana' },
  { value: 'ht', label: 'Haiti' },
  { value: 'hn', label: 'Honduras' },
  { value: 'hu', label: 'Hungary' },
  { value: 'is', label: 'Iceland' },
  { value: 'in', label: 'India' },
  { value: 'id', label: 'Indonesia' },
  { value: 'ir', label: 'Iran' },
  { value: 'iq', label: 'Iraq' },
  { value: 'ie', label: 'Ireland' },
  { value: 'il', label: 'Israel' },
  { value: 'it', label: 'Italy' },
  { value: 'jm', label: 'Jamaica' },
  { value: 'jp', label: 'Japan' },
  { value: 'jo', label: 'Jordan' },
  { value: 'kz', label: 'Kazakhstan' },
  { value: 'ke', label: 'Kenya' },
  { value: 'ki', label: 'Kiribati' },
  { value: 'kp', label: 'Korea, North' },
  { value: 'kr', label: 'Korea, South' },
  { value: 'kw', label: 'Kuwait' },
  { value: 'kg', label: 'Kyrgyzstan' },
  { value: 'la', label: 'Laos' },
  { value: 'lv', label: 'Latvia' },
  { value: 'lb', label: 'Lebanon' },
  { value: 'ls', label: 'Lesotho' },
  { value: 'lr', label: 'Liberia' },
  { value: 'ly', label: 'Libya' },
  { value: 'li', label: 'Liechtenstein' },
  { value: 'lt', label: 'Lithuania' },
  { value: 'lu', label: 'Luxembourg' },
  { value: 'mg', label: 'Madagascar' },
  { value: 'mw', label: 'Malawi' },
  { value: 'my', label: 'Malaysia' },
  { value: 'mv', label: 'Maldives' },
  { value: 'ml', label: 'Mali' },
  { value: 'mt', label: 'Malta' },
  { value: 'mh', label: 'Marshall Islands' },
  { value: 'mr', label: 'Mauritania' },
  { value: 'mu', label: 'Mauritius' },
  { value: 'mx', label: 'Mexico' },
  { value: 'fm', label: 'Micronesia' },
  { value: 'md', label: 'Moldova' },
  { value: 'mc', label: 'Monaco' },
  { value: 'mn', label: 'Mongolia' },
  { value: 'me', label: 'Montenegro' },
  { value: 'ma', label: 'Morocco' },
  { value: 'mz', label: 'Mozambique' },
  { value: 'mm', label: 'Myanmar' },
  { value: 'na', label: 'Namibia' },
  { value: 'nr', label: 'Nauru' },
  { value: 'np', label: 'Nepal' },
  { value: 'nl', label: 'Netherlands' },
  { value: 'nz', label: 'New Zealand' },
  { value: 'ni', label: 'Nicaragua' },
  { value: 'ne', label: 'Niger' },
  { value: 'ng', label: 'Nigeria' },
  { value: 'mk', label: 'North Macedonia' },
  { value: 'no', label: 'Norway' },
  { value: 'om', label: 'Oman' },
  { value: 'pk', label: 'Pakistan' },
  { value: 'pw', label: 'Palau' },
  { value: 'pa', label: 'Panama' },
  { value: 'pg', label: 'Papua New Guinea' },
  { value: 'py', label: 'Paraguay' },
  { value: 'pe', label: 'Peru' },
  { value: 'ph', label: 'Philippines' },
  { value: 'pl', label: 'Poland' },
  { value: 'pt', label: 'Portugal' },
  { value: 'qa', label: 'Qatar' },
  { value: 'ro', label: 'Romania' },
  { value: 'ru', label: 'Russia' },
  { value: 'rw', label: 'Rwanda' },
  { value: 'kn', label: 'Saint Kitts and Nevis' },
  { value: 'lc', label: 'Saint Lucia' },
  { value: 'vc', label: 'Saint Vincent and the Grenadines' },
  { value: 'ws', label: 'Samoa' },
  { value: 'sm', label: 'San Marino' },
  { value: 'st', label: 'Sao Tome and Principe' },
  { value: 'sa', label: 'Saudi Arabia' },
  { value: 'sn', label: 'Senegal' },
  { value: 'rs', label: 'Serbia' },
  { value: 'sc', label: 'Seychelles' },
  { value: 'sl', label: 'Sierra Leone' },
  { value: 'sg', label: 'Singapore' },
  { value: 'sk', label: 'Slovakia' },
  { value: 'si', label: 'Slovenia' },
  { value: 'sb', label: 'Solomon Islands' },
  { value: 'so', label: 'Somalia' },
  { value: 'za', label: 'South Africa' },
  { value: 'ss', label: 'South Sudan' },
  { value: 'es', label: 'Spain' },
  { value: 'lk', label: 'Sri Lanka' },
  { value: 'sd', label: 'Sudan' },
  { value: 'sr', label: 'Suriname' },
  { value: 'se', label: 'Sweden' },
  { value: 'ch', label: 'Switzerland' },
  { value: 'sy', label: 'Syria' },
  { value: 'tw', label: 'Taiwan' },
  { value: 'tj', label: 'Tajikistan' },
  { value: 'tz', label: 'Tanzania' },
  { value: 'th', label: 'Thailand' },
  { value: 'tl', label: 'Timor-Leste' },
  { value: 'tg', label: 'Togo' },
  { value: 'to', label: 'Tonga' },
  { value: 'tt', label: 'Trinidad and Tobago' },
  { value: 'tn', label: 'Tunisia' },
  { value: 'tr', label: 'Turkey' },
  { value: 'tm', label: 'Turkmenistan' },
  { value: 'tv', label: 'Tuvalu' },
  { value: 'ug', label: 'Uganda' },
  { value: 'ua', label: 'Ukraine' },
  { value: 'ae', label: 'United Arab Emirates' },
  { value: 'gb', label: 'United Kingdom' },
  { value: 'us', label: 'United States' },
  { value: 'uy', label: 'Uruguay' },
  { value: 'uz', label: 'Uzbekistan' },
  { value: 'vu', label: 'Vanuatu' },
  { value: 'va', label: 'Vatican City' },
  { value: 've', label: 'Venezuela' },
  { value: 'vn', label: 'Vietnam' },
  { value: 'ye', label: 'Yemen' },
  { value: 'zm', label: 'Zambia' },
  { value: 'zw', label: 'Zimbabwe' }
];

const continents = [
  { value: 'africa', label: 'Afrique' },
  { value: 'asia', label: 'Asie' },
  { value: 'europe', label: 'Europe' },
  { value: 'north_america', label: 'Amérique du Nord' },
  { value: 'south_america', label: 'Amérique du Sud' },
  { value: 'oceania', label: 'Océanie' },
  { value: 'antarctica', label: 'Antarctique' }
];

interface Country {
  value: string;
  label: string;
}

export function ProjectEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [isLoading, setIsLoading] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    isOnline: false,
    status: statusOptions[0],
    projectName: '',
    projectSheetLink: '',
    budget: '',
    startDate: new Date(),
    endDate: new Date(),
    selectedCountries: [] as Country[],
    cities: [] as { value: string, label: string }[],
    continent: null,
    beneficiaries: '',
    shortDescription: '',
    longDescription: '',
    imageMap: ''
  });

  useEffect(() => {
    const fetchProject = async () => {
      if (!user) {
        navigate('/login');
        return;
      }

      if (!id || id === 'undefined') {
        navigate('/dashboard');
        return;
      }

      try {
        const { data, error: fetchError } = await supabase
          .from('projects')
          .select('*')
          .eq('id', id)
          .eq('user_id', user.id)
          .single();

        if (fetchError) {
          if (fetchError.code === 'PGRST116') {
            navigate('/dashboard');
            return;
          }
          throw fetchError;
        }

        if (data) {
          // Handle cities data properly based on its type
          let citiesArray = [];
          if (Array.isArray(data.cities)) {
            // If cities is already an array, map it directly
            citiesArray = data.cities.map(city => ({ value: city, label: city }));
          } else if (typeof data.cities === 'string' && data.cities.trim()) {
            // If cities is a non-empty string, split it
            citiesArray = data.cities.split(',').map(city => ({
              value: city.trim(),
              label: city.trim()
            }));
          }

          setFormData({
            isOnline: data.is_online || false,
            status: statusOptions.find(s => s.value === data.status) || statusOptions[0],
            projectName: data.title || '',
            projectSheetLink: data.project_sheet_link || '',
            budget: data.budget?.toString() || '',
            startDate: data.start_date ? new Date(data.start_date) : new Date(),
            endDate: data.end_date ? new Date(data.end_date) : new Date(),
            selectedCountries: data.countries?.map(c =>
              countries.find(country => country.label === c || country.value === c)
            ).filter(Boolean) || [],
            cities: citiesArray,
            continent:
              continents.find(
                c =>
                  c.label.toLowerCase() === data.continent?.toLowerCase() ||
                  c.value === data.continent
              ) || null,
            beneficiaries: data.beneficiaries?.toString() || '',
            shortDescription: data.short_description || '',
            longDescription: data.long_description || '',
            imageMap: data.image_map || ''
          });
        }
      } catch (err) {
        console.error('Erreur lors du chargement du projet :', err);
        setError("Échec du chargement des données du projet");
        setTimeout(() => navigate('/dashboard'), 2000);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProject();
  }, [id, user, navigate]);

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

  const handleFiles = async (files: File[]) => {
    const file = files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const url = e.target?.result as string;
        setFormData(prev => ({ ...prev, imageMap: url }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!id || !user) {
      setError("ID de projet ou informations utilisateur manquants");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const { error: updateError } = await supabase
        .from('projects')
        .update({
          is_online: formData.isOnline,
          status: formData.status.value,
          title: formData.projectName,
          project_sheet_link: formData.projectSheetLink,
          budget: formData.budget ? parseFloat(formData.budget) : null,
          start_date: formData.startDate.toISOString(),
          end_date: formData.endDate.toISOString(),
          countries: formData.selectedCountries.map(c => c.value),
          cities: formData.cities.map(city => city.value),
          continent: formData.continent ? formData.continent.value : null,
          beneficiaries: formData.beneficiaries ? parseInt(formData.beneficiaries) : null,
          short_description: formData.shortDescription,
          long_description: formData.longDescription,
          image_map: formData.imageMap,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      // Show success message
      const successMessage = document.createElement('div');
      successMessage.className = 'fixed bottom-4 right-4 bg-white text-gray-800 px-6 py-3 rounded-lg shadow-lg border border-gray-200';
      successMessage.textContent = 'Modifications enregistrées avec succès';
      document.body.appendChild(successMessage);
      setTimeout(() => successMessage.remove(), 3000);

    } catch (err) {
        console.error('Erreur lors de la mise à jour du projet :', err);
        setError("Échec de l'enregistrement des modifications du projet");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="ml-64 flex-1 p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
  );
}

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="ml-64 flex-1">
        <div className="bg-white border-b border-gray-200 p-6">
          <h1 className="text-3xl font-light text-gray-900">{formData.projectName || 'Modifier le projet'}</h1>
        </div>
        
        <div className="p-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-light mb-6">Informations générales</h2>
            
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}
            
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                  <label className="text-sm font-medium text-gray-700">
                    Statut du projet
                  </label>
                <Toggle
                  checked={formData.isOnline}
                  onChange={(e) => setFormData({ ...formData, isOnline: e.target.checked })}
                />
                <span className="text-sm text-gray-600">
                  {formData.isOnline ? 'En ligne' : 'Hors ligne'}
                </span>
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phase du projet
                  </label>
                <Select
                  value={formData.status}
                  onChange={(value) => value && setFormData({ ...formData, status: value })}
                  options={statusOptions}
                  className="w-full"
                />
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom du projet
                  </label>
                <input
                  type="text"
                  value={formData.projectName}
                  onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lien vers la fiche projet
                </label>
                <input
                  type="text"
                  value={formData.projectSheetLink}
                  onChange={(e) => setFormData({ ...formData, projectSheetLink: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Budget prévu (en euros)
                  </label>
                <input
                  type="number"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Début du programme
                  </label>
                  <DatePicker
                    selected={formData.startDate}
                    onChange={(date) => date && setFormData({ ...formData, startDate: date })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fin du programme
                  </label>
                  <DatePicker
                    selected={formData.endDate}
                    onChange={(date) => date && setFormData({ ...formData, endDate: date })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pays
                  </label>
                <Select
                  isMulti
                  value={formData.selectedCountries}
                  onChange={(value) => setFormData({ ...formData, selectedCountries: value as Country[] })}
                  options={countries}
                  className="w-full"
                />
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Villes
                  </label>
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2 mb-2">
                    {formData.cities.map((city, index) => (
                      <div key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-md flex items-center text-sm">
                        <span>{city.label}</span>
                        <button 
                          type="button"
                          className="ml-1 text-blue-600 hover:text-blue-800"
                          onClick={() => {
                            const newCities = [...formData.cities];
                            newCities.splice(index, 1);
                            setFormData({
                              ...formData,
                              cities: newCities
                            });
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex">
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Tapez le nom d'une ville et appuyez sur Entrée"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                          e.preventDefault();
                          const newCity = e.currentTarget.value.trim();
                          const newCityObj = { value: newCity, label: newCity };
                          setFormData({
                            ...formData,
                            cities: [...formData.cities, newCityObj]
                          });
                          e.currentTarget.value = '';
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Continent
                </label>
                <Select
                  value={formData.continent}
                  onChange={(value) => setFormData({ ...formData, continent: value })}
                  options={continents}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre de bénéficiaires
                </label>
                <input
                  type="number"
                  value={formData.beneficiaries}
                  onChange={(e) => setFormData({ ...formData, beneficiaries: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                Description courte : une brève introduction affichée sur la vignette de votre projet, visible sur la page d'accueil
                </label>
                <input
                  type="text"
                  value={formData.shortDescription}
                  onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                  className="input-field"
                  maxLength={150}
                />
                <p className="mt-1 text-xs text-gray-500 text-right">
                  {formData.shortDescription.length}/150
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                Description détaillée : décrivez votre projet, son objectif et présentez ses objectifs généraux et spécifiques
                </label>
                <textarea
                  value={formData.longDescription}
                  onChange={(e) => setFormData({ ...formData, longDescription: e.target.value })}
                  className="input-field min-h-[150px]"
                  rows={5}
                  maxLength={750}
                />
                <p className="mt-1 text-xs text-gray-500 text-right">
                  {formData.longDescription.length}/750
                </p>
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Carte
                  <em> (Vous pouvez utiliser des outils comme Canvas ou des images ChatGPT pour créer la carte que vous souhaitez. Avec un compte ChatGPT gratuit, vous pouvez taper le prompt suivant : "Crée une carte minimaliste de style Google Map de (Pays), avec des repères sur (Villes, Villes, Villes)")</em>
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
                  {formData.imageMap ? (
                    <div className="relative w-32 h-32 mx-auto">
                      <img
                        src={formData.imageMap}
                        alt="Carte"
                        className="w-full h-full object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, imageMap: '' }))}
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
                        className="text-sm text-blue-600 hover:text-blue-800"
                      >
                        Télécharger un fichier
                      </button>
                      <p className="mt-2 text-xs text-gray-500">
                        ou glissez-déposez
                      </p>
                      <p className="text-xs text-gray-500">
                        PNG, JPG jusqu'à 10 Mo
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className={`px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md shadow-sm hover:bg-blue-700 ${
                    isSaving ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {isSaving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {isChatOpen && id && (
        <ChatAssistant projectId={id} onClose={() => setIsChatOpen(false)} />
      )}
      <button
        onClick={() => setIsChatOpen((prev) => !prev)}
        className="fixed bottom-6 left-6 bg-blue-600 text-white p-4 rounded-full shadow-lg"
      >
        💬
      </button>
    </div>
  );
}