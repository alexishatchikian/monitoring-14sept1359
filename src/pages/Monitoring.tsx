import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronRight, Calendar, Users, MapPin, ExternalLink, Search, Filter, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';

type Language = 'en' | 'fr';

const translations: Record<Language, Record<string, string>> = {
  en: {
    back: 'Back',
    searchProjects: 'Search projects...',
    showFilters: 'Show filters',
    hideFilters: 'Hide filters',
    status: 'Status',
    allStatuses: 'All Statuses',
    just_started: 'Just Started',
    in_progress: 'In Progress',
    completed: 'Completed',
    dateRange: 'Date Range',
    allTime: 'All Time',
    activeProjects: 'Active Projects',
    completedProjects: 'Completed Projects',
    showing: 'Showing',
    of: 'of',
    projects: 'projects',
    consult: 'Consult',
    projectsTitle: 'Initiative Développement Projects',
    overview: 'Real-time overview of all active projects',
    online: 'Online',
    offline: 'Offline',
    notSet: 'Not set',
    no: 'No',
    beneficiaries: 'beneficiaries',
    noCountries: 'No countries',
    noCities: 'No cities',
    viewDetails: 'View Details',
    noProjectsFound: 'No projects found matching your filters',
    failedToLoad: 'Failed to load projects'
  },
  fr: {
    back: 'Retour',
    searchProjects: 'Rechercher des projets...',
    showFilters: 'Afficher les filtres',
    hideFilters: 'Masquer les filtres',
    status: 'Statut',
    allStatuses: 'Tous les statuts',
    just_started: 'Tout juste démarré',
    in_progress: 'En cours',
    completed: 'Terminé',
    dateRange: 'Période',
    allTime: 'Toutes périodes',
    activeProjects: 'Projets actifs',
    completedProjects: 'Projets terminés',
    showing: 'Affichage de',
    of: 'sur',
    projects: 'projets',
    consult: 'Consulter',
    projectsTitle: "Projets d'Initiative Développement",
    overview: 'Vue en temps réel de tous les projets actifs',
    online: 'En ligne',
    offline: 'Hors ligne',
    notSet: 'Non défini',
    no: 'Aucun',
    beneficiaries: 'bénéficiaires',
    noCountries: 'Aucun pays',
    noCities: 'Aucune ville',
    viewDetails: 'Voir les détails',
    noProjectsFound: 'Aucun projet ne correspond à vos filtres',
    failedToLoad: 'Impossible de charger les projets'
  }
} as const;

interface Project {
  id: string;
  title: string;
  short_description: string;
  start_date: string;
  end_date: string;
  beneficiaries: number | null;
  countries: string[];
  cities: string[] | string;
  is_online: boolean;
  status: 'just_started' | 'in_progress' | 'completed';
  organization_id: string;
}

export function Monitoring() {
  const navigate = useNavigate();
  const [lang, setLang] = useState<Language>('fr');
  const t = (key: keyof typeof translations['en']) => translations[lang][key];
  const [showProjects, setShowProjects] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const location = useLocation();

  // Load projects but don't show them immediately
  useEffect(() => {
    fetchProjects();
    // Check if we should show projects based on navigation state
    if (location.state?.showProjects) {
      setShowProjects(true);
    }
  }, [location.state]);

  const fetchProjects = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('projects')
        .select(`
          id, title, short_description, start_date, end_date, 
          beneficiaries, countries, cities, is_online, status, 
          organization_id, continent, budget, long_description,
          image_map, images
        `)
        .eq('is_online', true)
        .eq('organization_id', '19e61ab1-9eae-42e6-a00d-c989237bd32b')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setProjects(data || []);
      setFilteredProjects(data || []);
    } catch (err: any) {
      console.error('Error fetching projects:', err);
      
      // If it's a demo mode error, show sample data
      if (err?.message?.includes('Demo mode')) {
        const sampleProjects = [
          {
            id: 'demo-1',
            title: 'Projet de démonstration',
            short_description: 'Ceci est un projet de démonstration pour montrer les fonctionnalités de la plateforme.',
            start_date: '2024-01-01',
            end_date: '2024-12-31',
            beneficiaries: 1000,
            countries: ['France'],
            cities: 'Paris, Lyon',
            is_online: true,
            status: 'in_progress',
            organization_id: '19e61ab1-9eae-42e6-a00d-c989237bd32b'
          }
        ];
        setProjects(sampleProjects);
        setFilteredProjects(sampleProjects);
        setError(null);
        return;
      }
      
      setError(t('failedToLoad'));
    } catch (err) {
      console.error('Error fetching projects:', err);
      setError(t('failedToLoad'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    applyFilters();
  }, [searchQuery, statusFilter, dateFilter, projects]);

  const applyFilters = () => {
    let filtered = [...projects];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(project => 
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.short_description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.countries?.some(country => country.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (Array.isArray(project.cities) 
          ? project.cities.some(city => city.toLowerCase().includes(searchQuery.toLowerCase()))
          : project.cities?.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(project => project.status === statusFilter);
    }

    // Apply date filter
    const now = new Date();
    if (dateFilter === 'active') {
      filtered = filtered.filter(project => {
        const endDate = project.end_date ? new Date(project.end_date) : null;
        return endDate ? endDate >= now : false;
      });
    } else if (dateFilter === 'completed') {
      filtered = filtered.filter(project => {
        const endDate = project.end_date ? new Date(project.end_date) : null;
        return endDate ? endDate < now : false;
      });
    }

    setFilteredProjects(filtered);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return t('notSet');
    return new Date(dateString).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', {
      year: 'numeric',
      month: 'long'
    });
  };

  const renderFilterBar = () => (
    <div className="mb-8">
      <div className="backdrop-blur-xl bg-white/30 rounded-2xl border border-white/20 p-6">
        <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
          {/* Search input */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder={t('searchProjects')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/50 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>

          {/* Filter toggle button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center px-4 py-2 bg-white/50 border border-white/20 rounded-lg hover:bg-white/60 transition-colors"
          >
            <Filter className="h-4 w-4 mr-2" />
            <span>{showFilters ? t('hideFilters') : t('showFilters')}</span>
          </button>
        </div>

        {/* Expandable filters */}
        {showFilters && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Status filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('status')}
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 bg-white/50 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="all">{t('allStatuses')}</option>
                <option value="just_started">{t('just_started')}</option>
                <option value="in_progress">{t('in_progress')}</option>
                <option value="completed">{t('completed')}</option>
              </select>
            </div>

            {/* Date filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('dateRange')}
              </label>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as 'all' | 'active' | 'completed')}
                className="w-full px-4 py-2 bg-white/50 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="all">{t('allTime')}</option>
                <option value="active">{t('activeProjects')}</option>
                <option value="completed">{t('completedProjects')}</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Results count */}
      <div className="text-sm text-gray-600 mt-2">
        {t('showing')} {filteredProjects.length} {t('of')} {projects.length} {t('projects')}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen relative">
      {/* Background image with lighter overlay for iOS 7 style */}
      <div className="fixed inset-0 -z-20">
        <img
          src="https://af394c170e9ffeadce0ce4575f7674d3.cdn.bubble.io/f1687958760340x540867982441213500/27295710_l_normal_none.png"
          alt="Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-white/60" />
      </div>

      {/* iOS 7 style thin translucent bars */}
      <div className="fixed top-0 inset-x-0 h-[1px] bg-white/20 z-10" />
      <div className="fixed bottom-0 inset-x-0 h-[1px] bg-white/20 z-10" />

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        <div className="absolute top-9 right-4">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as Language)}
            className="px-2 py-1 bg-white/50 border border-white/20 rounded"
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </div>
        {showProjects ? (
          <button
            onClick={() => setShowProjects(false)}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-6 backdrop-blur-xl bg-white/30 px-4 py-2 rounded-full transition-all duration-300 ml-4 sm:ml-8"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            <span className="text-sm font-light">{t('back')}</span>
          </button>
        ) : null}

        {!showProjects ? (
          <div className="flex-1 flex items-center justify-center w-full max-w-2xl mx-auto px-4 text-center">
            <div className="backdrop-blur-xl bg-white/30 rounded-3xl p-12 border border-white/20 w-full">
              <div className="text-center space-y-12">
                <h1 className="text-[3rem] font-extralight tracking-tight text-gray-800">
                  {lang === 'fr' ? (
                    <>
                      Suivez{' '}
                      <span className="relative inline-block">
                        <span className="font-light text-gray-900">Initiative Développement</span>
                      </span>
                      <br />
                      <span className="text-gray-600">en temps réel</span>
                    </>
                  ) : (
                    <>
                      Follow{' '}
                      <span className="relative inline-block">
                        <span className="font-light text-gray-900">Initiative Développement</span>
                      </span>
                      <br />
                      <span className="text-gray-600">projects in real time</span>
                    </>
                  )}
                </h1>

                <button 
                  onClick={() => {
                    fetchProjects();
                    setShowProjects(true);
                  }}
                  className="group relative overflow-hidden px-10 py-2.5 rounded-full bg-gradient-to-b from-blue-400 to-blue-500 text-white font-light text-base transition-all duration-300 hover:opacity-90 active:opacity-100"
                >
                  <div className="relative flex items-center justify-center">
                    <span className="tracking-wide">{t('consult')}</span>
                    <ChevronRight className="ml-1.5 h-4 w-4 stroke-[1.5] transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>

              </div>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-7xl mx-auto px-4 py-24">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-extralight text-gray-900">
                {t('projectsTitle')}
              </h2>
              <p className="text-gray-600 mt-2 font-light">
                {t('overview')}
              </p>
            </div>

            {/* Filter bar */}
            {renderFilterBar()}

            {isLoading ? (
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
              </div>
            ) : error ? (
              <div className="text-center text-red-500">{error}</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"> 
              {filteredProjects.map((project) => (
                  <div
                    key={project.id}
                    className="backdrop-blur-xl bg-white/30 rounded-2xl border border-white/20 overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                  >
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="text-xl font-light text-gray-900">
                          {project.title}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-xs ${
                            project.is_online
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {project.is_online ? t('online') : t('offline')}
                        </span>
                      </div>

                      <p className="text-gray-600 text-sm mb-6">
                        {project.short_description}
                      </p>

                      <div className="space-y-3">
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="h-4 w-4 mr-2" />
                          <span>
                            {formatDate(project.start_date)} - {formatDate(project.end_date)}
                          </span>
                        </div>

                        <div className="flex items-center text-sm text-gray-600">
                          <Users className="h-4 w-4 mr-2" />
                          <span>
                            {project.beneficiaries
                              ? `${project.beneficiaries.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} ${t('beneficiaries')}`
                              : `${t('no')} ${t('beneficiaries')}`}
                          </span>
                        </div>

                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="h-4 w-4 mr-2" />
                          <span>
                            {project.countries?.join(', ') || t('noCountries')} - {
                              Array.isArray(project.cities)
                                ? project.cities.join(', ')
                                : project.cities?.split(',').map(city => city.trim()).join(', ') || t('noCities')
                            }
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => navigate(`/project/${project.id}`)}
                        className="mt-6 w-full flex items-center justify-center px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
                      >
                        <span>{t('viewDetails')}</span>
                        <ExternalLink className="ml-2 h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {filteredProjects.length === 0 && !isLoading && !error && (
              <div className="text-center text-gray-500">
                {t('noProjectsFound')}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}