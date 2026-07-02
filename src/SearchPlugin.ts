import { lazy } from 'react';
import { Search } from 'lucide-react';
import { BasePlugin, type PluginContext, type PluginManifest } from '@fefehun/react-plugin-core';
import en from './i18n/en/search.json';
import hu from './i18n/hu/search.json';

const SearchPage = lazy(() => import('./pages/SearchPage'));

/**
 * CR2-45 — Site-wide global search.
 *
 * Cross-cutting per the spec: search aggregates across documents,
 * customers, products/services, tasks, tickets, projects, filing,
 * calendar. Cheap client-side substring matching in v1; the real
 * search-index backend binds at CR-36+ (integration-binding set —
 * same class as CR2-44). The plugin ships a menu contribution at the
 * top of the sidebar so the entry point is visible everywhere.
 */
export class SearchPlugin extends BasePlugin {
  manifest: PluginManifest = {
    id: 'search',
    name: 'Search',
    version: '0.1.0',
    description: 'InnoNest site-wide search (CR2-45) — cross-module aggregate',
    dependencies: [
      'customers',
      'products',
      'tasks',
      'tickets',
      'projects',
      'filing',
      'calendar',
      'documents-core',
    ],
    permissions: [
      { id: 'search:read', pluginId: 'search', action: 'read', description: 'Use site-wide search', category: 'Search' },
    ],
  };

  routes = [
    { path: '/search', element: SearchPage, labelKey: 'search:title', requiresAuth: true, requiredPermissions: ['search:read'] },
  ];

  menuContributions = [
    {
      id: 'search',
      labelKey: 'search:menuLabel',
      path: '/search',
      icon: Search,
      /* Order 1 puts the search entry at the very top of the sidebar
         so it acts as the visible entry point per the spec's
         'globális fejléc-sáv' guidance (the framework Shell topbar
         is off-limits per CLAUDE.md, so top-of-sidebar is the
         closest honest surface). */
      order: 1,
      section: 'primary' as const,
      requiresAuth: true,
      requiredPermissions: ['search:read'],
    },
  ];

  initialize(context: PluginContext) {
    super.initialize(context);
    context.i18n.addResourceBundle('en', 'search', en);
    context.i18n.addResourceBundle('hu', 'search', hu);
  }
}
