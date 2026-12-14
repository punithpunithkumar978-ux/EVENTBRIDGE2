/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthPage } from './components/AuthPage';
import { DiscoverEventsPage } from './components/DiscoverEventsPage';
import { EventDetailView } from './components/EventDetailView';
import { ExploreTalentPage } from './components/ExploreTalentPage';
import { Footer } from './components/Footer';
import { ForOrganizationsPage } from './components/ForOrganizationsPage';
import { HomePage } from './components/HomePage';
import { IndividualDashboard } from './components/IndividualDashboard';
import { Navbar } from './components/Navbar';
import { OrganizationDashboard } from './components/OrganizationDashboard';
import { useAuth } from './context/AuthContext';
import {
  listPublicOrganizations,
  listPublicTalentProfiles,
  listPublishedEvents,
  subscribeUserNotifications,
} from './services/firestoreService';
import {
  AppRoute,
  EventItem,
  NotificationItem,
  OrganizationProfile,
  UserPublicProfile,
} from './types/domain';

export default function App() {
  const { user, authReady, registry, isAdmin } = useAuth();
  const [route, setRoute] = useState<AppRoute>('home');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('');
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [talentProfiles, setTalentProfiles] = useState<UserPublicProfile[]>([]);
  const [featuredOrgs, setFeaturedOrgs] = useState<OrganizationProfile[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [dataReady, setDataReady] = useState(false);

  const loadPublicData = useCallback(async () => {
    try {
      const [evList, talentList, orgList] = await Promise.all([
        listPublishedEvents(),
        listPublicTalentProfiles(),
        listPublicOrganizations(),
      ]);
      setEvents(evList);
      setTalentProfiles(talentList);
      setFeaturedOrgs(orgList.filter((o) => o.verified));
      setDataReady(true);
    } catch (err) {
      console.error('Failed loading public feeds:', err);
      setDataReady(true);
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    if (!authReady || !user) {
      setNotifications([]);
      return;
    }
    const unsub = subscribeUserNotifications(user.uid, setNotifications);
    return unsub;
  }, [authReady, user?.uid]);

  const handleNavigate = (nextRoute: AppRoute) => {
    setAdminOpen(false);
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectEvent = (ev: EventItem) => {
    setSelectedEvent(ev);
    setRoute('event-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const titles: Record<AppRoute, string> = {
      home: 'EVENTBRIDGE — The People Behind Every Great Event',
      discover: 'Discover Events — EVENTBRIDGE',
      talent: 'Explore Talent — EVENTBRIDGE',
      organizations: 'For Organizations — EVENTBRIDGE',
      about: 'About — EVENTBRIDGE',
      login: 'Sign In — EVENTBRIDGE',
      register: 'Get Started — EVENTBRIDGE',
      'event-detail': selectedEvent
        ? `${selectedEvent.title} — EVENTBRIDGE`
        : 'Event Details — EVENTBRIDGE',
      dashboard: 'Dashboard — EVENTBRIDGE',
    };
    document.title = titles[route] || titles.home;
  }, [route, selectedEvent]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F1E9D8] text-[#101010]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:bg-[#101010] focus:text-[#FFB52E] focus:rounded-full focus:text-xs focus:font-bold"
      >
        Skip to content
      </a>

      <Navbar
        currentRoute={route}
        onNavigate={handleNavigate}
        unreadNotifications={unreadCount}
      />

      <main id="main-content" className="flex-1">
        {route === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onSelectCategoryFilter={setSelectedCategoryFilter}
            onSelectRoleFilter={setSelectedRoleFilter}
            onSelectEvent={handleSelectEvent}
            events={events}
            talentProfiles={talentProfiles}
            featuredOrgs={featuredOrgs}
            dataReady={dataReady}
          />
        )}

        {route === 'discover' && (
          <DiscoverEventsPage
            events={events}
            initialCategory={selectedCategoryFilter}
            initialRole={selectedRoleFilter}
            onNavigate={handleNavigate}
            onSelectEvent={handleSelectEvent}
          />
        )}

        {route === 'event-detail' && selectedEvent && (
          <EventDetailView
            event={selectedEvent}
            onBack={() => handleNavigate('discover')}
            onNavigate={handleNavigate}
          />
        )}

        {route === 'talent' && (
          <ExploreTalentPage
            profiles={talentProfiles}
            initialRole={selectedRoleFilter}
            onNavigate={handleNavigate}
          />
        )}

        {route === 'organizations' && <ForOrganizationsPage onNavigate={handleNavigate} />}

        {route === 'about' && <AboutPage onNavigate={handleNavigate} />}

        {route === 'login' && <AuthPage mode="login" onNavigate={handleNavigate} />}

        {route === 'register' && <AuthPage mode="register" onNavigate={handleNavigate} />}

        {route === 'dashboard' && (
          !user || !registry || !user.emailVerified ? (
            <AuthPage mode="login" onNavigate={handleNavigate} />
          ) : adminOpen && isAdmin ? (
            <AdminDashboard
              onBack={() => setAdminOpen(false)}
              onRefreshPublic={() => void loadPublicData()}
            />
          ) : registry.accountType === 'organization' ? (
            <OrganizationDashboard
              notifications={notifications}
              onNavigate={handleNavigate}
              onRefreshPublicEvents={() => void loadPublicData()}
              onOpenAdmin={isAdmin ? () => setAdminOpen(true) : undefined}
            />
          ) : (
            <IndividualDashboard
              events={events}
              notifications={notifications}
              onNavigate={handleNavigate}
              onSelectEvent={handleSelectEvent}
              onOpenAdmin={isAdmin ? () => setAdminOpen(true) : undefined}
            />
          )
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
