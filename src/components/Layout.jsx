import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { BarChart3, BookOpen, ClipboardCheck, Home, Library, Menu, MessageCircle, MessagesSquare, PlaySquare, Volume2, X } from 'lucide-react';
import AccessibilityControl from '@/components/AccessibilityControl';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/learning', label: 'My Learning', icon: BookOpen },
  { to: '/sounds', label: 'Sound Library', icon: Volume2 },
  { to: '/videos', label: 'Video Library', icon: PlaySquare },
  { to: '/progress', label: 'My Progress', icon: BarChart3 },
];

const TOOL_ITEMS = [
  { to: '/scenarios', label: 'Scenario Practice', icon: MessagesSquare },
  { to: '/resources', label: 'Resources', icon: Library },
  { to: '/coach', label: 'Coach', icon: MessageCircle },
  { to: '/assessment', label: 'Assessment', icon: ClipboardCheck },
];

function MenuLinks({ items, onNavigate }) {
  return items.map((item) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-2.5 rounded-lg text-base font-medium transition-colors ${
          isActive
            ? 'bg-sidebar-accent text-sidebar-accent-foreground'
            : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
        }`
      }
    >
      <item.icon className="w-5 h-5 shrink-0" aria-hidden="true" />
      {item.label}
    </NavLink>
  ));
}

function FullMenu({ onNavigate }) {
  return (
    <>
      <MenuLinks items={NAV_ITEMS} onNavigate={onNavigate} />
      <p className="px-4 pt-5 pb-1 text-sm text-sidebar-foreground/75">More volunteer tools</p>
      <MenuLinks items={TOOL_ITEMS} onNavigate={onNavigate} />
    </>
  );
}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex">
      <button
        type="button"
        onClick={() => document.getElementById('main').focus()}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to main content
      </button>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-sidebar text-sidebar-foreground fixed inset-y-0 left-0 z-30">
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sidebar-primary flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-sidebar-primary-foreground" />
            </div>
            <div>
              <p className="text-lg font-bold leading-tight text-sidebar-foreground">kidsREAD</p>
              <p className="text-sm text-sidebar-foreground/75">Volunteer Learning Hub</p>
            </div>
          </div>
        </div>
        <nav aria-label="Main" className="flex-1 min-h-0 overflow-y-auto p-4 space-y-1">
          <FullMenu />
        </nav>
        <div className="p-4 border-t border-sidebar-border space-y-2">
          <AccessibilityControl />
          <p className="text-xs text-sidebar-foreground/75 px-4">NLB · kidsREAD Pilot 2.0</p>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 inset-x-0 z-30 bg-sidebar text-sidebar-foreground px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-sidebar-primary-foreground" />
          </div>
          <span className="font-bold text-base">kidsREAD <span className="font-medium">Learning Hub</span></span>
        </div>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-lg hover:bg-sidebar-accent" aria-label="Menu" aria-expanded={mobileOpen}>
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-20 bg-black/40" onClick={() => setMobileOpen(false)}>
          <div className="absolute top-14 inset-x-0 max-h-[calc(100vh-3.5rem-4.5rem)] overflow-y-auto bg-sidebar p-4 pb-6 space-y-1 shadow-lg overscroll-contain" onClick={(e) => e.stopPropagation()}>
            <FullMenu onNavigate={() => setMobileOpen(false)} />
            <div className="pt-2 mt-2 border-t border-sidebar-border">
              <AccessibilityControl />
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main id="main" tabIndex={-1} className="focus-visible:outline-none flex-1 md:ml-64 pt-14 md:pt-0 min-h-screen min-w-0 overflow-x-hidden">
        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <nav aria-label="Main sections" className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-card border-t border-border flex items-center justify-around px-2 py-2">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 flex-1 px-1 py-1 rounded-lg text-xs font-medium transition-colors ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[11px] leading-tight text-center">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}