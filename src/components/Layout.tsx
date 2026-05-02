import { Link, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, AlertOctagon, Scale, LogOut, UserCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStore } from '@/store';

export default function Layout() {
  const location = useLocation();
  const { currentUser, logout } = useStore();

  const getNavigation = () => {
    const baseNav = [{ name: 'Dashboard', href: '/', icon: LayoutDashboard }];
    
    if (currentUser?.role === 'Superadmin') {
      return [
        ...baseNav,
        { name: 'Siswa', href: '/students', icon: Users },
        { name: 'Pelanggaran', href: '/violations', icon: AlertOctagon },
        { name: 'Aturan Poin', href: '/rules', icon: Scale },
        { name: 'Pengguna', href: '/users', icon: UserCircle },
      ];
    }
    
    if (currentUser?.role === 'GuruPiket') {
      return [
        ...baseNav,
        { name: 'Siswa', href: '/students', icon: Users },
        { name: 'Pelanggaran', href: '/violations', icon: AlertOctagon },
      ];
    }
    
    // Siswa & Orang Tua only see Dashboard/Riwayat
    return baseNav;
  };

  const navigation = getNavigation();

  return (
    <div className="flex min-h-screen bg-[#f5f5f5] font-sans">
      {/* Sidebar - Desktop-first precision */}
      <div className="hidden w-64 flex-col border-r bg-white md:flex print:hidden">
        <div className="flex h-16 shrink-0 items-center gap-2 px-6 border-b">
          <img src="https://iili.io/qfyg44I.png" alt="Logo SMK As-Syafi'iyah" className="h-8 w-8 object-contain" />
          <span className="text-lg font-semibold tracking-tight text-gray-900">Tatib Assyafi'iyah</span>
        </div>
        
        <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
          <nav className="flex-1 space-y-1 px-3">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-red-50 text-red-700 hover:bg-red-50"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                  )}
                >
                  <item.icon
                    className={cn(
                      "mr-3 h-5 w-5 flex-shrink-0",
                      isActive ? "text-red-700" : "text-gray-400 group-hover:text-gray-500"
                    )}
                    aria-hidden="true"
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
        
        <div className="border-t p-4 flex flex-col gap-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-700 font-bold text-sm">
              {currentUser?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{currentUser?.name}</p>
              <p className="text-xs text-gray-500 truncate">{currentUser?.role}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-red-600 transition-colors px-2 py-1.5"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Column */}
      <div className="flex flex-1 flex-col overflow-hidden print:w-full print:block">
        {/* Mobile topbar */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b bg-white px-4 md:hidden shadow-sm print:hidden">
          <div className="flex items-center gap-2">
            <img src="https://iili.io/qfyg44I.png" alt="Logo SMK As-Syafi'iyah" className="h-8 w-8 object-contain" />
            <span className="text-lg font-semibold tracking-tight text-gray-900">Tatib SMK</span>
          </div>
          <button onClick={logout} className="p-2 text-gray-500 hover:text-red-600">
             <LogOut className="h-5 w-5" />
          </button>
        </div>
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto focus:outline-none pb-20 md:pb-0 print:overflow-visible">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 print:p-0">
            <Outlet />
          </div>
        </main>
      </div>
      
      {/* Mobile bottom navigation simple alternative */}
      <nav className="fixed bottom-0 z-50 w-full border-t bg-white md:hidden grid grid-cols-4 pb-safe justify-items-center print:hidden">
        {navigation.map((item) => {
           const isActive = location.pathname === item.href;
           return (
            <Link
               key={item.name}
               to={item.href}
               className={cn(
                 "flex flex-col items-center justify-center p-3 text-xs font-medium w-full",
                 isActive ? "text-red-600 bg-red-50" : "text-gray-500"
               )}
            >
               <item.icon className="mb-1 h-5 w-5" />
               <span className="truncate max-w-[80px]">{item.name}</span>
            </Link>
           );
        })}
      </nav>
    </div>
  );
}
