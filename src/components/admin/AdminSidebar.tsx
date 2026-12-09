import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAdminStore } from '../../store/adminStore';
import type { AdminRole } from '../../store/adminStore';

interface NavItem {
  label: string;
  path: string;
  icon: string;
  roles: AdminRole[];
  group?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard',       path: '/admin/dashboard',        icon: '📊', roles: ['super_admin', 'finance_admin', 'support_agent', 'game_manager'], group: 'overview' },
  { label: 'Users',           path: '/admin/users',            icon: '👥', roles: ['super_admin', 'support_agent'],                                   group: 'overview' },
  { label: 'Finance',         path: '/admin/finance',          icon: '💰', roles: ['super_admin', 'finance_admin'],                                   group: 'finance' },
  { label: 'Casino Funds',    path: '/admin/casino-financial', icon: '🏦', roles: ['super_admin', 'finance_admin'],                                   group: 'finance' },
  { label: 'Withdrawals',     path: '/admin/withdrawals',      icon: '💸', roles: ['super_admin', 'finance_admin'],                                   group: 'finance' },
  { label: 'Games',           path: '/admin/games',            icon: '🎰', roles: ['super_admin', 'game_manager'],                                    group: 'games' },
  { label: 'RTP Control',     path: '/admin/rtp',              icon: '📈', roles: ['super_admin', 'game_manager'],                                    group: 'games' },
  { label: 'Jackpots',        path: '/admin/jackpots',         icon: '🎯', roles: ['super_admin', 'game_manager'],                                    group: 'games' },
  { label: 'Live Tables',     path: '/admin/live-tables',      icon: '📡', roles: ['super_admin', 'game_manager'],                                    group: 'games' },
  { label: 'Analytics',       path: '/admin/analytics',        icon: '📉', roles: ['super_admin', 'finance_admin', 'game_manager'],                   group: 'insights' },
  { label: 'Fraud & Risk',    path: '/admin/fraud',            icon: '🚨', roles: ['super_admin', 'support_agent'],                                   group: 'insights' },
  { label: 'Support Tickets', path: '/admin/support-tickets',  icon: '🎫', roles: ['super_admin', 'support_agent'],                                   group: 'support' },
  { label: 'Audit Logs',      path: '/admin/audit',            icon: '📜', roles: ['super_admin', 'support_agent'],                                   group: 'support' },
];

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  const { adminProfile } = useAdminStore();
  const { pathname } = useLocation();

  const visibleItems = adminProfile
    ? NAV_ITEMS.filter((item) => item.roles.includes(adminProfile.admin_role))
    : [];

  // Render items grouped with a thin divider between each group
  const rendered: React.ReactNode[] = [];
  let lastGroup = '';
  visibleItems.forEach((item, i) => {
    if (item.group && item.group !== lastGroup && i > 0) {
      rendered.push(
        <div key={`divider-${item.group}`} className="my-1 mx-3 border-t border-white/5" />
      );
    }
    lastGroup = item.group ?? '';
    const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
    rendered.push(
      <Link
        key={item.path}
        to={item.path}
        onClick={onClose}
        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
          isActive
            ? 'text-[#FFD700] border-l-2 border-yellow-400 bg-yellow-400/5 pl-[10px]'
            : 'text-white/50 hover:text-white hover:bg-white/5'
        }`}
      >
        <span className="text-base leading-none w-5 text-center">{item.icon}</span>
        <span className={isActive ? 'font-semibold' : ''}>{item.label}</span>
      </Link>
    );
  });

  const sidebarContent = (
    <nav className="flex flex-col p-3">
      <div className="px-3 py-3 mb-2">
        <span className="font-orbitron font-bold text-[#FFD700] tracking-widest text-base">
          NEON NOIR
        </span>
        <p className="text-white/30 text-xs mt-0.5">Admin Panel</p>
      </div>
      {rendered}
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-[#0a0a0f] border-r border-white/10 fixed left-0 top-0 h-screen z-20 overflow-y-auto scrollbar-thin" style={{ scrollbarColor: 'rgba(139,0,255,0.5) transparent', scrollbarWidth: 'thin' }}>
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <aside className="relative z-50 w-56 bg-[#0a0a0f] border-r border-white/10 h-full overflow-y-auto scrollbar-thin" style={{ scrollbarColor: 'rgba(139,0,255,0.5) transparent', scrollbarWidth: 'thin' }}>
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
