import type { User } from 'firebase/auth';
import {
  FileText,
  LayoutGrid,
  LogOut,
  Menu,
  MessageCircle,
  Mic,
  Plus,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { AppLanguage, SavedRoadmapRecord } from '../types/legal.ts';
import { BrandLogo } from './BrandLogo.tsx';
import type { PageRoute } from './Header.tsx';
import { ThemeLangControls } from './ThemeLangControls.tsx';

export type WorkspaceSection = 'dashboard' | 'chat' | 'documents' | 'voice' | 'settings';

interface WorkspaceLayoutProps {
  section: WorkspaceSection;
  headerTitle: string;
  user: User;
  conversations: SavedRoadmapRecord[];
  activeConversationId: number | null;
  onSelectConversation: (record: SavedRoadmapRecord) => void;
  onNewChat: () => void;
  onSelectSection: (section: WorkspaceSection) => void;
  onLogOut: () => void;
  onGoHome: () => void;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
  children: ReactNode;
}

export function WorkspaceLayout({
  section,
  headerTitle,
  user,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onSelectSection,
  onLogOut,
  onGoHome,
  language,
  onChangeLanguage,
  theme,
  onToggleTheme,
  children,
}: WorkspaceLayoutProps) {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const filteredChats = conversations.filter((c) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return c.title.toLowerCase().includes(q) || c.queryText.toLowerCase().includes(q);
  });

  const displayName = user.displayName || user.email?.split('@')[0] || t('workspace.dashboard.guestName');
  const initial = displayName.charAt(0).toUpperCase();

  const navItems: Array<{ id: WorkspaceSection; label: string; icon: typeof LayoutGrid }> = [
    { id: 'dashboard', label: t('workspace.sidebar.dashboard'), icon: LayoutGrid },
    { id: 'chat', label: t('workspace.sidebar.chat'), icon: MessageCircle },
    { id: 'documents', label: t('workspace.sidebar.documents'), icon: FileText },
    { id: 'voice', label: t('workspace.sidebar.voice'), icon: Mic },
    { id: 'settings', label: t('workspace.sidebar.settings'), icon: Settings },
  ];

  const handleNavClick = (id: WorkspaceSection) => {
    setSidebarOpen(false);
    onSelectSection(id);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0f3324] text-[#f3efe6] dark:bg-[#0c1812]">
      {/* Brand Lockup */}
      <div className="flex items-center justify-between px-4 pb-4 pt-5">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-3 text-start"
        >
          <BrandLogo className="h-9 w-9 border border-[#2f5b46]" />
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-bold text-white">{t('brand')}</span>
            <span className="text-[11px] text-[#b4c8bc]">{t('header.subtitle')}</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label={t('common.closeSidebar')}
          className="rounded p-1 text-[#b4c8bc] hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* + New chat button */}
      <div className="px-3.5">
        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            onNewChat();
          }}
          className="flex h-10 w-full items-center gap-2 rounded-md border border-[#285a44] bg-[#1b4b36] px-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#235d44] dark:border-[#2c7a56] dark:bg-[#2b7a57] dark:hover:bg-[#328c64]"
        >
          <Plus className="h-4 w-4" />
          <span>{t('workspace.sidebar.newChat')}</span>
        </button>

        {/* Search chats */}
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute start-3 top-2.5 h-3.5 w-3.5 text-[#90ab9c]" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t('workspace.sidebar.searchChats')}
            aria-label={t('workspace.sidebar.searchChats')}
            className="h-9 w-full rounded-md border border-[#24523d] bg-[#123929] pe-3 ps-8 text-xs text-white placeholder:text-[#98b2a3] focus:border-[#c9a76a] focus:outline-none dark:border-[#23362b] dark:bg-[#101e17]"
          />
        </div>
      </div>

      {/* Primary Sidebar Navigation */}
      <nav className="mt-4 space-y-1 px-2.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors ${
                active
                  ? 'border border-[#436854]/60 bg-[#254d3c] text-white dark:border-[#394d40] dark:bg-[#1f3127]'
                  : 'border border-transparent text-[#d4e0d8] hover:bg-[#184432] hover:text-white dark:hover:bg-[#15251d]'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active ? 'text-[#c9a76a]' : 'text-[#b4c8bc]'
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Conversations List */}
      <div className="mt-5 flex-1 overflow-y-auto px-3.5">
        {filteredChats.length === 0 ? (
          <p className="px-1 text-xs leading-relaxed text-[#b4c8bc]/85">
            {t('workspace.sidebar.noConversations')}
          </p>
        ) : (
          <div className="space-y-1">
            {filteredChats.slice(0, 20).map((chat) => {
              const selected = activeConversationId === chat.id && section === 'chat';
              return (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => {
                    setSidebarOpen(false);
                    onSelectConversation(chat);
                  }}
                  className={`block w-full truncate rounded-md px-2.5 py-2 text-start text-xs font-medium transition-colors ${
                    selected
                      ? 'bg-[#254d3c] text-white dark:bg-[#1f3127]'
                      : 'text-[#d0ddd5] hover:bg-[#184432] hover:text-white dark:hover:bg-[#15251d]'
                  }`}
                  title={chat.title}
                >
                  {chat.title}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Mobile language/theme controls inside drawer */}
      <div className="border-t border-[#204936] px-3.5 py-3 sm:hidden dark:border-[#1d2e25]">
        <ThemeLangControls
          language={language}
          onChangeLanguage={onChangeLanguage}
          theme={theme}
          onToggleTheme={onToggleTheme}
          variant="topbar-dark"
        />
      </div>

      {/* Bottom User Footer */}
      <div className="border-t border-[#204936] p-4 dark:border-[#1d2e25]">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c9a76a] text-sm font-bold text-[#14211a]">
            {initial}
          </div>
          <span className="truncate text-sm font-semibold text-white">{displayName}</span>
        </div>

        <button
          type="button"
          onClick={onLogOut}
          className="mt-3.5 flex w-full items-center gap-2.5 rounded-md px-1 py-1.5 text-sm font-medium text-[#d4e0d8] transition-colors hover:text-white"
        >
          <LogOut className="h-4 w-4 rtl:rotate-180" />
          <span>{t('workspace.sidebar.logOut')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#faf6ee] text-[#1a2620] dark:bg-[#0c1611] dark:text-[#f3efe6]">
      {/* Desktop Fixed Sidebar (~252px matching screenshots 3 & 4) */}
      <aside className="hidden w-[252px] shrink-0 border-e border-[#204936] lg:block dark:border-[#1d2e25]">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-[272px] shrink-0 shadow-2xl">{sidebarContent}</div>
          <button
            type="button"
            aria-label={t('common.closeDrawer')}
            onClick={() => setSidebarOpen(false)}
            className="flex-1 bg-black/50 backdrop-blur-[1px]"
          />
        </div>
      )}

      {/* Right Main Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Workspace Topbar matching screenshots 3 & 4 */}
        <header className="flex h-[68px] shrink-0 items-center justify-between gap-4 border-b border-[#e3dac8] bg-[#fffdf8] px-5 sm:px-7 dark:border-[#1e2f26] dark:bg-[#0e1a14]">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={t('common.openMenu')}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#e3dac8] text-[#1a2620] lg:hidden dark:border-[#24362c] dark:text-[#f3efe6]"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="min-w-0 leading-tight">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#b79662] dark:text-[#c9a76a]">
                {t('brand')}
              </p>
              <h1 className="truncate text-base font-bold text-[#1a2620] dark:text-[#f3efe6]">
                {headerTitle}
              </h1>
            </div>
          </div>

          <div className="hidden sm:block">
            <ThemeLangControls
              language={language}
              onChangeLanguage={onChangeLanguage}
              theme={theme}
              onToggleTheme={onToggleTheme}
              variant="surface"
            />
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

export type { PageRoute };
