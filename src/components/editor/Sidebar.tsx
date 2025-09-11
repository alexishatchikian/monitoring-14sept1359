import React from 'react';
import { NavLink, useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import {
  ArrowLeft,
  FolderKanban,
  Milestone,
  FileBox,
  BarChart3,
  PieChart,
  LineChart,
  DollarSign,
  Users,
  Image,
  Newspaper,
  Share2,
} from 'lucide-react';

const navItems = [
  { icon: FolderKanban, label: 'Informations générales', path: '/project/:id/edit' },
  { icon: Milestone, label: 'Étapes clés', path: '/project/:id/milestones' },
  { icon: FileBox, label: 'Ressources', path: '/project/:id/resources' },
  { icon: BarChart3, label: 'Dataviz 1', path: '/project/:id/dataviz/1' },
  { icon: PieChart, label: 'Dataviz 2', path: '/project/:id/dataviz/2' },
  { icon: LineChart, label: 'Dataviz 3', path: '/project/:id/dataviz/3' },
  { icon: PieChart, label: 'Dataviz 4', path: '/project/:id/dataviz/4' },
  { icon: DollarSign, label: 'Budget dépensé', path: '/project/:id/budget' },
  { icon: Users, label: 'Équipe', path: '/project/:id/team' },
  { icon: Image, label: 'Image', path: '/project/:id/picture' },
  { icon: Newspaper, label: 'Presse', path: '/project/:id/press' },
  { icon: Share2, label: 'Réseaux sociaux', path: '/project/:id/social-media' },
  { icon: Users, label: 'Donateurs', path: '/project/:id/donors' },
];

export function Sidebar() {
  const navigate = useNavigate();
  const { id } = useParams();
  const user = useAuthStore((state) => state.user);

  return (
    <div className="w-64 border-r border-gray-200 h-screen fixed left-0 top-0 overflow-hidden">
      {/* Simple background with custom color */}
<div className="absolute inset-0 bg-gray-50"></div>

      {/* Content */}
<div className="relative z-10 h-full bg-gray-50">
<div className="p-6 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
        <span className="text-xl font-bold text-gray-900">Initiative Développement</span>
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        </div>
      </div>
      <nav className="p-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            // Replace :id in the path with the actual project ID
            const path = item.path.replace(':id', id || '');
            
            return (
              <li key={path}>
                <NavLink
                  to={path}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-gray-100 text-gray-900'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`
                  }
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
      </div>
    </div>
  );
}