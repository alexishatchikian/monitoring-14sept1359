import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  DollarSign,
  Heart,
  Star,
  Zap,
  Trophy,
  Target,
  Lightbulb,
  Flag,
  Rocket,
  Calendar,
  X,
  ExternalLink,
  MapPin,
  FileText,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { projectTranslations, ProjectTranslationKey } from '../locales/project';

interface ProjectData {
  title: string;
  project_sheet_link?: string;
  continent: string;
  countries: string[];
  cities: string[];
  start_date: string;
  end_date: string;
  budget: number;
  beneficiaries: number;
  long_description: string;
  image_map: string;
  images?: string[];
  money_spent: number;
  dv1_titre?: string;
  dv1_vizualisation_type?: string;
  dv1_value?: number;
  dv1_nom_icon?: string;
  dv1_short_description?: string;
  image_dv1?: string;
  dv2_titre?: string;
  dv2_vizualisation_type?: string;
  dv2_value?: number;
  dv2_nom_icon?: string;
  dv2_short_description?: string;
  image_dv2?: string;
  dv3_titre?: string;
  dv3_vizualisation_type?: string;
  dv3_value?: number;
  dv3_nom_icon?: string;
  dv3_short_description?: string;
  image_dv3?: string;
  dv4_titre?: string;
  dv4_vizualisation_type?: string;
  dv4_value?: number;
  dv4_nom_icon?: string;
  dv4_short_description?: string;
  image_dv4?: string;
  dv5_titre?: string;
  dv5_vizualisation_type?: string;
  dv5_value?: number;
  dv5_nom_icon?: string;
  dv5_short_description?: string;
  image_dv5?: string;
}

interface Milestone {
  id: string;
  name_milestone: string;
  status_milestone: string;
}

interface Resource {
  id: string;
  title_resource: string;
  link_resource: string;
}

interface TeamMember {
  id: string;
  first_name: string;
  last_name: string;
  job_title: string;
  linkedin_url: string;
}

interface PressLink {
  id: string;
  press_url: string;
}

interface Photo {
  id: string;
  la_photo: string;
}

interface SocialMediaPost {
  id: string;
  date_publication: string;
  picture_rs: string;
  description: string;
}

export function ProjectView() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [projectData, setProjectData] = useState<ProjectData | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [socialMediaPosts, setSocialMediaPosts] = useState<SocialMediaPost[]>([]);
  const [pressLinks, setPressLinks] = useState<PressLink[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<'en' | 'fr'>('fr');
  const t = (key: ProjectTranslationKey) => projectTranslations[language][key];

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat(language === 'fr' ? 'fr-FR' : 'en-US', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);

  // Determine which sections should be displayed based on available data
  const showMilestones = milestones.length > 0;
  const showResources = resources.length > 0;
  const showTeam = teamMembers.length > 0;
  const showPress = pressLinks.length > 0;
  const showSocialMedia = socialMediaPosts.length > 0;
  const showDescription = !!projectData?.long_description?.trim();
  const showGallery = photos.length > 0;

  useEffect(() => {
    const fetchProjectData = async () => {
      if (!id) return;
    
      try {
        // D'abord, chargez uniquement les données du projet principal
        const { data: projectData, error: projectError } = 
          await supabase.from('projects').select('*').eq('id', id).single();
    
        if (projectError) throw projectError;
        setProjectData(projectData);
        
        // Définissez isLoading à false après avoir chargé les données principales
        setIsLoading(false);
        
        // Chargez les données secondaires en parallèle, mais indépendamment
        const loadSecondaryData = async () => {
          try {
            const [
              { data: milestonesData },
              { data: resourcesData },
              { data: teamData },
              { data: postsData },
              { data: pressData },
              { data: photosData }
            ] = await Promise.all([
              supabase.from('key_milestones').select('*').eq('project_id', id).order('created_at', { ascending: true }),
              supabase.from('resources').select('*').eq('project_id', id).order('created_at', { ascending: true }),
              supabase.from('team').select('*').eq('project_id', id).order('created_at', { ascending: true }),
              supabase.from('social_media_posts').select('*').eq('project_id', id).order('date_publication', { descending: true }),
              supabase.from('press').select('*').eq('project_id', id).order('created_at', { ascending: true }),
              supabase.from('photos_projet').select('*').eq('project_id', id).order('created_at', { ascending: true })
            ]);
      
            setMilestones(milestonesData || []);
            setResources(resourcesData || []);
            setTeamMembers(teamData || []);
            setSocialMediaPosts(postsData || []);
            setPressLinks(pressData || []);
            setPhotos(photosData || []);
          } catch (error) {
            console.error('Error loading secondary data:', error);
            // Ne pas définir d'erreur globale ici, car les données principales sont déjà chargées
          }
        };
        
        // Démarrez le chargement des données secondaires sans attendre
        loadSecondaryData();
        
      } catch (err) {
        console.error('Error fetching primary project data:', err);
        setError('Failed to load project data');
        setIsLoading(false);
      }
    };    

    fetchProjectData();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="//c5ceaa4e16cfaa43c4e175e2d8739333.cdn.bubble.io/f1746520780728x935469771053896400/image.png"
            alt="Background"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/20"></div>
        </div>
        
        {/* Modern spinner */}
        <div className="text-center relative z-10 bg-white/20 backdrop-blur-md p-8 rounded-xl shadow-lg">
          <div className="mx-auto w-16 h-16 relative">
            <div className="absolute top-0 left-0 w-full h-full border-4 border-t-4 border-t-blue-500 border-solid rounded-full animate-spin"></div>
            <div className="absolute top-0 left-0 w-full h-full border-4 border-transparent border-solid rounded-full animate-pulse"></div>
          </div>
          <p className="mt-6 text-white text-lg font-light">{t('loading')}</p>
        </div>
      </div>
    );
  }

  if (error || !projectData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">{error || t('projectNotFound')}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 btn-primary"
          >
            {t('returnToDashboard')}
          </button>
        </div>
      </div>
    );
  }


  const getIconComponent = (iconName: string) => {
    const icons: { [key: string]: React.ComponentType } = {
      Heart,
      Star,
      Zap,
      Trophy,
      Target,
      Lightbulb,
      Flag,
      Rocket,
      DollarSign,
      Calendar,
      ExternalLink,
      // Ajoute ici des remplacements manuels
      Energy: Zap,
      Idea: Lightbulb,
      Growth: Rocket,
    };
    return icons[iconName] || null;
  };  

  const renderDataViz = (
    title?: string,
    type?: string,
    value?: number,
    iconName?: string,
    imageUrl?: string,
    description?: string
  ) => {
    if (!title) return null;

    const IconComponent = iconName ? getIconComponent(iconName) : null;

    return (
      <div className="p-6 rounded-xl bg-white/50 backdrop-blur-sm text-center h-full flex flex-col justify-between">
        <h3 className="text-lg font-medium mb-2">{title}</h3>
        {imageUrl ? (
          <div className="flex justify-center mb-4">
            <img src={imageUrl} alt={title} className="h-8 w-8 object-contain" />
          </div>
        ) : IconComponent && (
          <div className="flex justify-center mb-4">
            <IconComponent className="h-8 w-8 text-gray-700" />
          </div>
        )}
        <div className="flex-1 flex items-center justify-center">
          {type === 'pie' && (
            <div className="relative w-16 h-16 mx-auto">
              <svg className="transform -rotate-90 w-full h-full">
                <circle
                  className="text-gray-200"
                  strokeWidth="4"
                  stroke="currentColor"
                  fill="transparent"
                  r="30"
                  cx="32"
                  cy="32"
                />
                <circle
                  className="text-blue-500"
                  strokeWidth="4"
                  strokeDasharray={2 * Math.PI * 30}
                  strokeDashoffset={2 * Math.PI * 30 * (1 - (value || 0) / 100)}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="transparent"
                  r="30"
                  cx="32"
                  cy="32"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm">
                {value}%
              </span>
            </div>
          )}
          {type === 'progress' && (
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all duration-300"
                style={{ width: `${value || 0}%` }}
              />
            </div>
          )}
        </div>
        <p className="text-sm text-gray-600 mt-4">{description}</p>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
  {/* Background image */}
  <div className="absolute inset-0 overflow-hidden">
    <img
      src="//c5ceaa4e16cfaa43c4e175e2d8739333.cdn.bubble.io/f1746520780728x935469771053896400/image.png"
      alt="Background"
      className="w-full h-full object-cover"
    />
    <div className="absolute inset-0 bg-black/10"></div>
  </div>

  <div className="relative w-full px-4 sm:px-6 lg:px-8 py-8">
  <div className="flex items-center justify-between mb-6">
    <div className="flex items-center space-x-4">
      <Link
        to="/monitoring"
        state={{ showProjects: true }}
        className="flex items-center text-gray-600 hover:text-gray-900 backdrop-blur-xl bg-white/30 px-4 py-2 rounded-full transition-all duration-300"
      >
        <ArrowLeft className="h-5 w-5 mr-2" />
        <span className="text-sm font-light">{t('backToProjects')}</span>
      </Link>
    </div>
    <div className="flex items-center space-x-4">
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value as 'en' | 'fr')}
        className="text-sm border rounded-md px-2 py-1 bg-white/70 backdrop-blur-sm"
      >
        <option value="fr">FR</option>
        <option value="en">EN</option>
      </select>
      <img
        src="//c5ceaa4e16cfaa43c4e175e2d8739333.cdn.bubble.io/f1745919871208x834959280769949300/ID_LOGO_couleur_carre%CC%81_FB.jpg"
        alt="Logo ID"
        className="h-10 object-contain"
      />
    </div>
  </div>


        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
          <div className="backdrop-blur-xl bg-white/70 rounded-3xl shadow-lg border border-white/20 overflow-hidden h-full flex items-center justify-center">
            <div className="min-h-[350px] flex items-center justify-center w-full">
  {projectData?.image_map ? (
                <img
                  src={projectData.image_map}
                  alt="Project Map"
                  className="max-h-72 w-auto object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <MapPin className="h-12 w-12 mb-4" />
                  <p className="text-sm">{t('noMapImage')}</p>
                </div>
              )}
            </div>
          </div>

          <div className="backdrop-blur-xl bg-white/70 rounded-3xl p-8 shadow-lg border border-white/20">
            <h2 className="text-3xl font-extralight text-gray-900 mb-8 flex items-center">
              {projectData.title}
              {projectData.project_sheet_link && (
                <a
                  href={projectData.project_sheet_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-2 text-gray-600 hover:text-gray-900"
                >
                  <FileText className="h-5 w-5" />
                </a>
              )}
            </h2>
            <div className="space-y-6">
              <div className="group">
                <span className="text-sm font-light text-gray-500 group-hover:text-gray-700 transition-colors duration-200">
                  {t('continent')}
                </span>
                <p className="text-lg font-light text-gray-900">{projectData.continent}</p>
              </div>
              {projectData.images && projectData.images.length > 0 && (
                <div className="group">
                  <span className="text-sm font-light text-gray-500 group-hover:text-gray-700 transition-colors duration-200">
                    {t('donors')}
                  </span>
                  <div className="flex flex-wrap items-center gap-3 mt-2">
  {projectData.images.map((imageUrl, index) => (
    <div key={index} className="w-10 h-10 rounded-lg overflow-hidden">
      <img
        src={imageUrl}
        alt={`Donor logo ${index + 1}`}
        className="w-full h-full object-cover"
      />
    </div>
  ))}
</div>
                </div>
              )}
              <div className="group">
                <span className="text-sm font-light text-gray-500 group-hover:text-gray-700 transition-colors duration-200">
                  {t('countries')}
                </span>
                <p className="text-lg font-light text-gray-900">{projectData.countries?.join(', ')}</p>
              </div>
              <div className="group">
                <span className="text-sm font-light text-gray-500 group-hover:text-gray-700 transition-colors duration-200">
                  {t('cities')}
                </span>
                <p className="text-lg font-light text-gray-900">
                  {Array.isArray(projectData.cities)
                    ? projectData.cities.join(', ')
                    : projectData.cities}
                </p>
              </div>
              <div className="group">
                <span className="text-sm font-light text-gray-500 group-hover:text-gray-700 transition-colors duration-200">
                  {t('programDuration')}
                </span>
                <p className="text-lg font-light text-gray-900">
                  {formatDate(projectData.start_date)} – {formatDate(projectData.end_date)}
                </p>
              </div>
              <div className="group">
                <span className="text-sm font-light text-gray-500 group-hover:text-gray-700 transition-colors duration-200">
                  {t('plannedBudget')}
                </span>
                <p className="text-lg font-light text-gray-900">{formatCurrency(projectData.budget)}</p>
              </div>
              <div className="group">
                <span className="text-sm font-light text-gray-500 group-hover:text-gray-700 transition-colors duration-200">
                  {t('numberOfParticipants')}
                </span>
                <p className="text-lg font-light text-gray-900">{projectData.beneficiaries}</p>
              </div>
            </div>
          </div>
        </div>

        {showDescription && (
          <div className="backdrop-blur-xl bg-white/70 rounded-3xl p-8 shadow-lg border border-white/20 mb-8 h-fit">
            <h2 className="text-3xl font-extralight text-gray-900 mb-4">{t('projectDescription')}</h2>
            <p className="text-gray-600 leading-relaxed font-light whitespace-pre-line">
              {projectData.long_description}
            </p>
          </div>
        )}

        <div className="backdrop-blur-xl bg-white/70 rounded-3xl p-8 shadow-lg border border-white/20 mb-8">
          <h2 className="text-3xl font-extralight text-gray-900 mb-8 text-center">
            {t('activityMonitoring')}
          </h2>

          {(showMilestones || showResources) && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {showMilestones && (
                <div className="space-y-4">
                  <h3 className="text-xl font-light mb-4">{t('keyMilestones')}</h3>
                  <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                    {milestones.map(milestone => (
                      <div key={milestone.id} className="flex items-center space-x-3">
                        <div
                          className={`h-4 w-4 rounded-full border-2 flex-shrink-0 ${
                            milestone.status_milestone === 'completed'
                              ? 'bg-green-500 border-green-600'
                              : milestone.status_milestone === 'in_progress'
                                ? 'bg-yellow-400 border-yellow-600 animate-pulse'
                                : 'bg-gray-300 border-gray-400'
                          }`}
                        />
                        <span className="text-sm font-light">{milestone.name_milestone}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {showResources && (
                <div className="space-y-4">
                  <h3 className="text-xl font-light mb-4">{t('resources')}</h3>
                  <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                    {resources.map(resource => (
                      <div key={resource.id} className="p-4 rounded-xl bg-white/50 backdrop-blur-sm">
                        {resource.link_resource ? (
                          <a
                            href={resource.link_resource}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-blue-600 transition-colors"
                          >
                            <h4 className="font-medium">{resource.title_resource}</h4>
                          </a>
                        ) : resource.file_data ? (
                          <a
                            href={resource.file_data}
                            download={resource.file_name}
                            className="hover:text-blue-600 transition-colors"
                          >
                            <h4 className="font-medium">{resource.title_resource}</h4>
                          </a>
                        ) : (
                          <h4 className="font-medium">{resource.title_resource}</h4>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-6 mt-8">
            {renderDataViz(
              projectData.dv1_titre,
              projectData.dv1_vizualisation_type,
              projectData.dv1_value,
              projectData.dv1_nom_icon,
              projectData.image_dv1,
              projectData.dv1_short_description
            )}
            {renderDataViz(
              projectData.dv2_titre,
              projectData.dv2_vizualisation_type,
              projectData.dv2_value,
              projectData.dv2_nom_icon,
              projectData.image_dv2,
              projectData.dv2_short_description
            )}
            {renderDataViz(
              projectData.dv3_titre,
              projectData.dv3_vizualisation_type,
              projectData.dv3_value,
              projectData.dv3_nom_icon,
              projectData.image_dv3,
              projectData.dv3_short_description
            )}
            {renderDataViz(
              projectData.dv4_titre,
              projectData.dv4_vizualisation_type,
              projectData.dv4_value,
              projectData.dv4_nom_icon,
              projectData.image_dv4,
              projectData.dv4_short_description
            )}
            {renderDataViz(
              projectData.dv5_titre,
              projectData.dv5_vizualisation_type,
              projectData.dv5_value,
              projectData.dv5_nom_icon,
              projectData.image_dv5,
              projectData.dv5_short_description
            )}
            <div className="p-6 rounded-xl bg-white/50 backdrop-blur-sm text-center">
              <DollarSign className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <p className="text-sm font-light">{t('budgetProgress')}</p>
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-green-500 transition-all duration-300"
                  style={{ width: `${(projectData.money_spent / projectData.budget) * 100}%` }}
                />
              </div>
              <p className="mt-2 text-sm">
                {formatCurrency(projectData.money_spent)} / {formatCurrency(projectData.budget)}
              </p>
            </div>
          </div>
        </div>

        {showGallery && (
          <div className="backdrop-blur-xl bg-white/70 rounded-3xl p-8 shadow-lg border border-white/20 mb-8">
            <h2 className="text-3xl font-extralight text-gray-900 mb-8 text-center">
              {t('projectGallery')}
            </h2>

            <div
              className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6 ${
                photos.length > 8 ? 'max-h-80 overflow-y-auto pr-2' : ''
              }`}
            >
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="aspect-square rounded-lg overflow-hidden group relative cursor-pointer"
                  onClick={() => setSelectedPhoto(photo)}
                >
                  <img
                    src={photo.la_photo}
                    alt="Project"
                    className="w-full h-full object-cover transform transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity duration-300 flex items-center justify-center">
                    <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      {t('viewLarger')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(showTeam || showPress) && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
            {showTeam && (
              <div className="backdrop-blur-xl bg-white/70 rounded-3xl p-8 shadow-lg border border-white/20">
                <h3 className="text-xl font-light mb-6">{t('team')}</h3>
                <div className="space-y-4">
                  {teamMembers.map(member => (
                    <div key={member.id} className="flex items-center space-x-4">
                      {member.photo_url ? (
                        <img
                          src={member.photo_url}
                          alt={`${member.first_name} ${member.last_name}`}
                          className="h-16 w-16 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center">
                          <span className="text-xl font-medium text-gray-600">
                            {member.first_name[0]}{member.last_name[0]}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="font-medium">{member.first_name} {member.last_name}</p>
                        <p className="text-sm text-gray-500">{member.job_title}</p>
                        {member.linkedin_url && (
                          <a
                            href={member.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 text-sm"
                          >
                            {t('linkedInProfile')}
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {showPress && (
              <div className="backdrop-blur-xl bg-white/70 rounded-3xl p-8 shadow-lg border border-white/20">
                <h3 className="text-xl font-light mb-6">{t('mediaCoverage')}</h3>
                <div className="space-y-4">
                  {pressLinks.map((link) => {
                    // Extract domain from URL
                    const domain = new URL(link.press_url).hostname.replace('www.', '');

                    return (
                    <a
                      key={link.id}
                      href={link.press_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-4 bg-white/50 rounded-lg hover:bg-white/70 transition-all duration-200 group relative overflow-hidden"
                    >
                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-r from-white/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                      <div className="relative flex items-start space-x-4">
                        {/* Website icon/favicon */}
                        <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-white/70 backdrop-blur-sm flex items-center justify-center border border-gray-100">
                          <img
                            src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
                            alt={domain}
                            className="w-6 h-6"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = 'https://www.google.com/s2/favicons?domain=example.com&sz=64';
                            }}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          {/* Domain name */}
                          <p className="text-sm font-medium text-gray-900 mb-1">
                            {domain}
                          </p>

                          {/* URL preview */}
                          <p className="text-sm text-gray-500 truncate group-hover:text-blue-600 transition-colors">
                            {link.press_url}
                          </p>
                        </div>

                        <ExternalLink className="flex-shrink-0 h-5 w-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                      </div>
                    </a>
                  );})}
                </div>
              </div>
            )}
          </div>
        )}

        {showSocialMedia && (
          <div className="backdrop-blur-xl bg-white/70 rounded-3xl p-8 shadow-lg border border-white/20 mb-8">
            <h2 className="text-3xl font-extralight text-gray-900 mb-8 text-center">
              {t('socialMediaUpdates')}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
              {socialMediaPosts.map(post => (
                <div key={post.id} className="group backdrop-blur-xl bg-white/70 rounded-2xl overflow-hidden border border-white/20 transition-all duration-300 hover:shadow-lg">
                  {post.picture_rs && (
                    <div className="relative aspect-square overflow-hidden">
                      <img
                        src={post.picture_rs}
                        alt="Social media post"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </div>
                  )}
                  <div className="p-4">
                    <p className="text-gray-700 font-light text-sm leading-relaxed line-clamp-3 mb-4">
                      {post.description}
                    </p>
                    <div className="flex items-center text-sm text-gray-500 font-medium">
                      <Calendar className="w-4 h-4 mr-2" />
                      {formatDate(post.date_publication)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Photo Modal */}
        {selectedPhoto && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="relative max-w-4xl w-full mx-4">
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
              >
                <X className="h-8 w-8" />
              </button>
              <img
                src={selectedPhoto.la_photo}
                alt="Project"
                className="w-full h-auto rounded-lg"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}