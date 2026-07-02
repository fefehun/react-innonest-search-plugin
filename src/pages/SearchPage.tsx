import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { SectionCard } from '@fefehun/react-innonest-ui-kit';
import { useCustomersStore } from '@fefehun/react-innonest-customers-plugin';
import { useProductsStore } from '@fefehun/react-innonest-products-plugin';
import { useTasksStore } from '@fefehun/react-innonest-tasks-plugin';
import { useTicketsStore } from '@fefehun/react-innonest-tickets-plugin';
import { useProjectsStore } from '@fefehun/react-innonest-projects-plugin';
import { useFilingStore } from '@fefehun/react-innonest-filing-plugin';
import { useCalendarStore } from '@fefehun/react-innonest-calendar-plugin';
import { useDocumentsStore } from '@fefehun/react-innonest-documents-core';

/**
 * CR2-45 — Site-wide global search page.
 *
 * Cross-module aggregation done client-side across every peer-store.
 * Each hit is a { id, label, route } tuple grouped by entity type;
 * the group is rendered when its bucket has ≥1 hit. Client-side
 * substring matching is honest v1 — the real search-index backend
 * binds at CR-36+ (integration-binding set, same class as CR2-44).
 *
 * Groups (per elofizetes-neutral cross-cutting spec §CR2-45):
 *   Ügyfelek / Termékek / Szolgáltatások / Dokumentumok /
 *   Feladatok / Ticketek / Projektek / Iktatások / Naptáresemények.
 */
type Hit = { id: string; label: string; sub?: string; route: string };

/** MIN_LEN — search fires only once the user has typed 2+ chars,
 *  matching the inputHint copy. Under-length queries render empty. */
const MIN_LEN = 2;

export default function SearchPage() {
  const { t } = useTranslation('search');
  const customers = useCustomersStore((s) => s.customers);
  const items = useProductsStore((s) => s.items);
  const tasks = useTasksStore((s) => s.tasks);
  const tickets = useTicketsStore((s) => s.tickets);
  const projects = useProjectsStore((s) => s.projects);
  const filingEntries = useFilingStore((s) => s.entries);
  const calendarEvents = useCalendarStore((s) => s.events);
  const documents = useDocumentsStore((s) => s.documents);

  const [query, setQuery] = useState('');

  /* Buckets are computed inside a single useMemo so the eight
     substring passes happen in one render. Route paths follow the
     host's existing plugin route map (e.g. /customers/:id/edit,
     /tasks — the tasks list opens the editor via a modal, so /tasks
     is the honest deep-link). */
  const buckets = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < MIN_LEN) {
      return {
        customers: [] as Hit[],
        products: [] as Hit[],
        services: [] as Hit[],
        documents: [] as Hit[],
        tasks: [] as Hit[],
        tickets: [] as Hit[],
        projects: [] as Hit[],
        filing: [] as Hit[],
        calendar: [] as Hit[],
      };
    }
    const hit = (haystacks: Array<string | null | undefined>) =>
      haystacks.some((h) => (h ?? '').toLowerCase().includes(q));

    const customerHits: Hit[] = customers
      .filter((c) => hit([c.name, c.taxNumber, c.email, c.customerCode]))
      .map((c) => ({ id: c.id, label: c.name, sub: c.taxNumber, route: `/customers/${c.id}/edit` }));

    const productHits: Hit[] = items
      .filter((i) => i.itemType === 'product' && hit([i.name, i.identifier, i.barcode]))
      .map((i) => ({ id: i.id, label: i.name, sub: i.identifier, route: `/products/${i.id}/edit` }));

    const serviceHits: Hit[] = items
      .filter((i) => i.itemType === 'service' && hit([i.name, i.identifier]))
      .map((i) => ({ id: i.id, label: i.name, sub: i.identifier, route: `/products/${i.id}/edit` }));

    const documentHits: Hit[] = documents
      .filter((d) => hit([d.docNumber, d.title]))
      .map((d) => ({ id: d.id, label: d.docNumber, sub: d.title, route: `/documents/${d.id}` }));

    const taskHits: Hit[] = tasks
      .filter((task) => hit([task.title, task.description, task.location]))
      .map((task) => ({ id: task.id, label: task.title, sub: task.location || undefined, route: `/tasks` }));

    const ticketHits: Hit[] = tickets
      .filter((tk) => hit([tk.subject, tk.description, tk.ticketNumber]))
      .map((tk) => ({ id: tk.id, label: tk.ticketNumber, sub: tk.subject, route: `/tickets/${tk.id}/edit` }));

    const projectHits: Hit[] = projects
      .filter((p) => hit([p.name, p.note]))
      .map((p) => ({ id: p.id, label: p.name, sub: undefined, route: `/projects` }));

    const filingHits: Hit[] = filingEntries
      .filter((f) => hit([f.filingNumber, f.subject, f.note]))
      .map((f) => ({ id: f.id, label: f.filingNumber, sub: f.subject, route: `/filing` }));

    const calendarHits: Hit[] = calendarEvents
      .filter((e) => hit([e.title, e.note]))
      .map((e) => ({ id: e.id, label: e.title, sub: e.startAt, route: `/calendar` }));

    return {
      customers: customerHits,
      products: productHits,
      services: serviceHits,
      documents: documentHits,
      tasks: taskHits,
      tickets: ticketHits,
      projects: projectHits,
      filing: filingHits,
      calendar: calendarHits,
    };
  }, [query, customers, items, documents, tasks, tickets, projects, filingEntries, calendarEvents]);

  const totalHits =
    buckets.customers.length +
    buckets.products.length +
    buckets.services.length +
    buckets.documents.length +
    buckets.tasks.length +
    buckets.tickets.length +
    buckets.projects.length +
    buckets.filing.length +
    buckets.calendar.length;

  const GROUP_ORDER: Array<keyof typeof buckets> = [
    'customers',
    'products',
    'services',
    'documents',
    'tasks',
    'tickets',
    'projects',
    'filing',
    'calendar',
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
      </div>

      <SectionCard>
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('inputPlaceholder')}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            data-testid="global-search-input"
          />
        </div>
        <p className="mt-2 text-xs text-gray-500">{t('inputHint')}</p>
        {query.trim().length >= MIN_LEN && (
          <p className="mt-2 text-xs text-gray-600" data-testid="global-search-total">
            {t('totalMatches', { n: totalHits })}
          </p>
        )}
      </SectionCard>

      {/* When query is under-length or empty, show nothing below the
          input. When query is ≥MIN_LEN and nothing matches, show a
          single empty-state row. Otherwise render each non-empty
          bucket as its own SectionCard. */}
      {query.trim().length >= MIN_LEN && totalHits === 0 && (
        <p className="mt-6 text-sm text-gray-500 italic" data-testid="global-search-empty">
          {t('empty')}
        </p>
      )}

      <div className="mt-6 space-y-4" data-testid="global-search-results">
        {GROUP_ORDER.filter((k) => buckets[k].length > 0).map((k) => (
          <SectionCard
            key={k}
            title={
              <span className="inline-flex items-center gap-2">
                {t(`groups.${k}`)}
                <span className="rounded-md bg-brand-100 text-brand-700 px-2 py-0.5 text-xs">
                  {buckets[k].length}
                </span>
              </span>
            }
          >
            <ul className="divide-y divide-gray-100" data-testid={`global-search-group-${k}`}>
              {buckets[k].map((h) => (
                <li key={h.id} data-testid={`global-search-hit-${k}-${h.id}`}>
                  <Link
                    to={h.route}
                    className="block py-2 hover:bg-gray-50"
                    data-testid={`global-search-link-${h.id}`}
                  >
                    <div className="text-sm font-medium text-gray-900">{h.label}</div>
                    {h.sub && <div className="text-xs text-gray-500">{h.sub}</div>}
                  </Link>
                </li>
              ))}
            </ul>
          </SectionCard>
        ))}
      </div>
    </div>
  );
}
