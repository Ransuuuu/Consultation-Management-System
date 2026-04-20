import { useNavigate } from "react-router";
import { useEffect } from "react";
import { Shield, UserCog, GraduationCap, BookOpen, LogOut } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import cpeLogo from 'figma:asset/e0bab06897ea064f8bae211b01bf75f166c439bd.png';

export function LandingPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  // Redirect authenticated users to their dashboard
  useEffect(() => {
    if (isAuthenticated && user) {
      switch (user.RoleName) {
        case 'SuperAdmin':
          navigate('/superadmin');
          break;
        case 'Secretary':
          navigate('/admin');
          break;
        case 'Professor':
          navigate('/faculty');
          break;
        case 'Student':
          navigate('/student');
          break;
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleDashboardNavigation = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // If logged in, redirect to correct dashboard
    switch (user?.RoleName) {
      case 'SuperAdmin':
        navigate('/superadmin');
        break;
      case 'Secretary':
        navigate('/admin');
        break;
      case 'Professor':
        navigate('/faculty');
        break;
      case 'Student':
        navigate('/student');
        break;
      default:
        navigate('/login');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const roles = [
    {
      title: 'SuperAdmin',
      icon: Shield,
      path: '/superadmin',
      description: 'Manage system administrators and oversee all operations',
      gradient: 'from-lime-400 to-green-400',
      glow: 'shadow-lime-500/50',
      roleName: 'SuperAdmin',
    },
    {
      title: 'Admin',
      icon: UserCog,
      path: '/admin',
      description: 'Approve faculty overrides and manage consultation reasons',
      gradient: 'from-emerald-400 to-teal-400',
      glow: 'shadow-emerald-500/50',
      roleName: 'Secretary',
    },
    {
      title: 'Faculty',
      icon: GraduationCap,
      path: '/faculty',
      description: 'Manage consultation requests and availability status',
      gradient: 'from-green-400 to-cyan-400',
      glow: 'shadow-green-500/50',
      roleName: 'Professor',
    },
    {
      title: 'Student',
      icon: BookOpen,
      path: '/student',
      description: 'Request consultations and track your academic progress',
      gradient: 'from-teal-400 to-lime-400',
      glow: 'shadow-teal-500/50',
      roleName: 'Student',
    },
  ];

  // Filter roles based on user's role (SuperAdmin sees all, others only see their own)
  const visibleRoles = isAuthenticated && user
    ? user.RoleName === 'SuperAdmin'
      ? roles
      : roles.filter(role => role.roleName === user.RoleName)
    : roles;

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated gradient background overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black opacity-95" />
      
      {/* Glowing orbs */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-green-500/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-lime-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      
      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="flex justify-end mb-4 gap-3">
            {isAuthenticated && user ? (
              <>
                <button
                  onClick={handleDashboardNavigation}
                  className="px-6 py-3 bg-gradient-to-r from-lime-500 to-green-500 text-black rounded-xl hover:from-lime-400 hover:to-green-400 transition font-bold shadow-lg shadow-green-500/50"
                >
                  Go to Dashboard
                </button>
                <button
                  onClick={handleLogout}
                  className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-400 hover:to-red-500 transition font-bold shadow-lg shadow-red-500/50 flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="px-6 py-3 bg-gradient-to-r from-lime-500 to-green-500 text-black rounded-xl hover:from-lime-400 hover:to-green-400 transition font-bold shadow-lg shadow-green-500/50"
              >
                Login / Sign Up
              </button>
            )}
          </div>
          <div className="mb-6">
            {/* CPE Logo */}
            <div className="w-40 h-40 mx-auto mb-6 bg-gradient-to-br from-lime-500/80 to-green-600/80 rounded-3xl flex items-center justify-center shadow-2xl shadow-green-500/50 p-8 animate-pulse">
              <img src={cpeLogo} alt="CpE Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-6xl md:text-7xl mb-4 font-black text-transparent bg-clip-text bg-gradient-to-r from-lime-400 via-green-400 to-emerald-400 animate-pulse">
              CpE Consultation System
            </h1>
            <p className="text-xl text-green-200/80 max-w-2xl mx-auto leading-relaxed">
              Technological Institute of the Philippines - A comprehensive database system for managing academic and non-academic consultations
            </p>
          </div>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto mb-12">
          {/* Only show cards if user is authenticated and has access */}
          {isAuthenticated && visibleRoles.map((role, index) => (
            <button
              key={role.title}
              onClick={() => navigate(role.path)}
              className="group relative bg-gray-900/80 backdrop-blur-sm rounded-2xl p-8 border-2 border-green-500/30 hover:border-green-400 transition-all duration-300 hover:-translate-y-3 hover:shadow-2xl hover:shadow-green-500/50"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Glow effect */}
              <div className={`absolute inset-0 bg-gradient-to-br ${role.gradient} rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity blur-xl`} />
              
              <div className={`w-20 h-20 mx-auto mb-6 bg-gradient-to-br ${role.gradient} rounded-2xl flex items-center justify-center shadow-2xl ${role.glow} group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
                <role.icon className="w-10 h-10 text-black" strokeWidth={2.5} />
              </div>
              
              <h3 className="text-2xl mb-3 text-green-400 group-hover:text-green-300 transition-colors">
                {role.title}
              </h3>
              
              <p className="text-green-200/60 text-sm leading-relaxed mb-4">
                {role.description}
              </p>
              
              <div className={`mt-4 text-sm font-bold bg-gradient-to-r ${role.gradient} bg-clip-text text-transparent group-hover:scale-110 transition-transform inline-block`}>
                Access Dashboard →
              </div>

              {/* Corner accent */}
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-green-400/20 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}
          
          {/* Show placeholder message if not authenticated */}
          {!isAuthenticated && (
            <div className="col-span-full text-center py-12">
              <p className="text-green-400/60 text-lg">
                Please login to access your dashboard
              </p>
            </div>
          )}
        </div>

        {/* Features Section */}
        <div className="mt-16 bg-gray-900/60 backdrop-blur-lg rounded-2xl p-8 max-w-4xl mx-auto border-2 border-green-500/30 shadow-2xl shadow-green-500/20">
          <h3 className="text-3xl mb-8 text-center text-green-400 font-bold">
            System Features
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-green-200">
            {[
              'Real-time consultation tracking',
              'Faculty availability management',
              'Analytics and reporting',
              'Multi-level approval workflow',
              'Normalized 3NF database structure',
              'Notification system',
            ].map((feature, index) => (
              <div key={index} className="flex items-start gap-3 group">
                <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-green-400 to-lime-400 flex items-center justify-center flex-shrink-0 mt-1 group-hover:scale-110 transition-transform shadow-lg shadow-green-500/50">
                  <div className="w-2 h-2 bg-black rounded-full" />
                </div>
                <span className="text-base group-hover:text-green-300 transition-colors">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Floating elements */}
        <div className="absolute top-40 right-10 w-3 h-3 bg-green-400 rounded-full animate-ping" />
        <div className="absolute bottom-40 left-10 w-2 h-2 bg-lime-400 rounded-full animate-ping" style={{ animationDelay: '0.5s' }} />
        <div className="absolute top-60 left-1/3 w-2 h-2 bg-emerald-400 rounded-full animate-ping" style={{ animationDelay: '1s' }} />
        
        {/* Footer */}
        <div className="mt-16 text-center">
          <div className="bg-gray-900/60 backdrop-blur-lg rounded-2xl p-8 max-w-2xl mx-auto border border-green-500/30 shadow-lg shadow-green-500/20">
            <h4 className="text-lg font-bold text-green-400 mb-4">Developed By</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-green-300">
              <div className="text-sm">Lance Kelly Manlangit</div>
              <div className="text-sm">Jarren Gatdula</div>
              <div className="text-sm">Venn Laurence Ruga</div>
              <div className="text-sm">Ernest Ponce</div>
              <div className="text-sm">Kristelle Evangelista</div>
            </div>
          </div>
          <div className="text-green-400/40 text-sm mt-6">
            © 2024 CpE Consultation System. All rights reserved.
          </div>
        </div>
      </div>
    </div>
  );
}