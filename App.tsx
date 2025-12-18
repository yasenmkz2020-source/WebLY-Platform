import React, { useState, useEffect } from 'react';
import { generateFunnelContent } from './services/geminiService';
import { auth } from './services/firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { FunnelData, AnalyticsData, FunnelTemplate, FunnelSection } from './types';
import { FunnelRenderer } from './components/FunnelRenderer';
import { FunnelEditor } from './components/FunnelEditor';
import { Dashboard } from './components/Dashboard';
import { FunnelManagement } from './components/FunnelManagement';
import { LandingPage } from './components/LandingPage';
import { AuthPage } from './components/AuthPage';
import { MainDashboard } from './components/MainDashboard';
import { CommandPalette, CommandAction } from './components/CommandPalette';
import { HintProvider } from './components/SmartHint';
import { Wand2, Layers, BarChart3, Settings, Play, Monitor, Smartphone, Tablet, Share2, Plus, ArrowRight, Paintbrush, AlignCenter, AlignLeft, AlignRight, EyeOff, Trash2, LogOut } from 'lucide-react';

// Mock Analytics Data
const MOCK_ANALYTICS: AnalyticsData = {
  views: 12450,
  conversions: 450,
  revenue: 21500,
  history: [
    { name: 'Mon', views: 1200, conversions: 40 },
    { name: 'Tue', views: 1500, conversions: 55 },
    { name: 'Wed', views: 1800, conversions: 70 },
    { name: 'Thu', views: 1400, conversions: 45 },
    { name: 'Fri', views: 2200, conversions: 90 },
    { name: 'Sat', views: 2800, conversions: 110 },
    { name: 'Sun', views: 1550, conversions: 40 },
  ]
};

const TEMPLATES: { id: FunnelTemplate, name: string, icon: string }[] = [
  { id: 'business', name: 'أعمال احترافي', icon: '🏢' },
  { id: 'fashion', name: 'موضة عصرية', icon: '👗' },
  { id: 'tech', name: 'تكنولوجيا وساس', icon: '⚡' },
];

type ViewState = 'landing' | 'auth' | 'app' | 'editor' | 'manage';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('landing');
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // App Data State
  const [funnel, setFunnel] = useState<FunnelData | null>(null);
  const [managedFunnel, setManagedFunnel] = useState<any>(null); // For Management Hub
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'builder' | 'analytics'>('builder');
  const [activePageId, setActivePageId] = useState<string>('');
  const [viewDevice, setViewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  // Selection & DnD State
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [draggedSectionIndex, setDraggedSectionIndex] = useState<number | null>(null);

  // Input State
  const [inputName, setInputName] = useState('');
  const [inputDesc, setInputDesc] = useState('');
  const [inputAudience, setInputAudience] = useState('');
  const [inputTone, setInputTone] = useState('Persuasive');
  const [inputPrice, setInputPrice] = useState('97');
  const [selectedTemplate, setSelectedTemplate] = useState<FunnelTemplate>('business');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleStart = () => {
    if (user) {
      setView('app');
    } else {
      setView('auth');
    }
  };

  const handleAuthSuccess = () => {
    setView('app');
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setView('landing');
    setFunnel(null);
  };

  const handleGenerate = async () => {
    if (!inputName || !inputDesc) return;
    setLoading(true);
    const result = await generateFunnelContent(
      inputName,
      inputDesc,
      Number(inputPrice),
      inputAudience,
      inputTone,
      selectedTemplate
    );

    if (result) {
      setFunnel(result);
      // Safer page selection logic
      const landing = result.pages?.find(p => p.type === 'landing');
      if (landing) {
        setActivePageId(landing.id);
      } else if (result.pages && result.pages.length > 0) {
        setActivePageId(result.pages[0].id);
      }
    }
    setLoading(false);
  };

  const activePage = funnel?.pages?.find(p => p.id === activePageId);
  const selectedSection = activePage?.sections?.find(s => s.id === selectedSectionId);

  // --- ACTIONS ---

  const handleUpdateSection = (sectionId: string, newContent: any) => {
    if (!funnel) return;
    setFunnel(prev => {
      if (!prev) return null;
      return {
        ...prev,
        pages: prev.pages.map(page => ({
          ...page,
          sections: page.sections.map(sec =>
            sec.id === sectionId ? { ...sec, content: newContent } : sec
          )
        }))
      };
    });
  };

  const handleUpdateStyle = (sectionId: string, newStyle: any) => {
    if (!funnel) return;
    setFunnel(prev => {
      if (!prev) return null;
      return {
        ...prev,
        pages: prev.pages.map(page => ({
          ...page,
          sections: page.sections.map(sec =>
            sec.id === sectionId ? { ...sec, style: { ...sec.style, ...newStyle } } : sec
          )
        }))
      };
    });
  };

  const handleDeleteSection = (sectionId: string) => {
    if (!funnel) return;
    if (window.confirm("هل أنت متأكد من حذف هذا القسم؟")) {
      setFunnel(prev => {
        if (!prev) return null;
        return {
          ...prev,
          pages: prev.pages.map(page => ({
            ...page,
            sections: page.sections.filter(s => s.id !== sectionId)
          }))
        }
      });
      setSelectedSectionId(null);
    }
  };

  // --- DRAG AND DROP HANDLERS ---

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedSectionIndex(index);
    // Required for Firefox
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedSectionIndex === null || draggedSectionIndex === index) return;

    // Reorder Logic
    if (activePage) {
      const newSections = [...activePage.sections];
      const draggedItem = newSections[draggedSectionIndex];
      newSections.splice(draggedSectionIndex, 1);
      newSections.splice(index, 0, draggedItem);

      setFunnel(prev => {
        if (!prev) return null;
        return {
          ...prev,
          pages: prev.pages.map(p => p.id === activePage.id ? { ...p, sections: newSections } : p)
        }
      });
      setDraggedSectionIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDraggedSectionIndex(null);
  };

  // --- COMMAND PALETTE HANDLER ---
  const handleCommandAction = (action: CommandAction) => {
    if (action === 'NEW_FUNNEL') {
      if (view !== 'app') setView('app');
      setTimeout(() => window.dispatchEvent(new Event('webly:create-funnel')), 100);
    }
    else if (action === 'TOGGLE_THEME') {
      // Dispatch toggle event (MainDashboard listens to it if mounted, or we can handle global theme context later)
      window.dispatchEvent(new Event('webly:toggle-theme'));
    }
    else if (action === 'GOTO_ANALYTICS') {
      if (view !== 'app') setView('app');
      setTimeout(() => window.dispatchEvent(new CustomEvent('webly:navigate', { detail: 'analytics' })), 100);
    }
    else if (action === 'OPEN_HELP') {
      if (view !== 'app') setView('app');
      setTimeout(() => window.dispatchEvent(new CustomEvent('webly:navigate', { detail: 'help' })), 100);
    }
    else if (action === 'UPDATE_PROFILE') {
      if (view !== 'app') setView('app');
      setTimeout(() => window.dispatchEvent(new CustomEvent('webly:navigate', { detail: 'settings' })), 100);
    }
  };

  // --- RENDER ---

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
      </div>
    );
  }

  if (view === 'landing') {
    return <LandingPage onStart={handleStart} onLogin={() => setView('auth')} />;
  }

  if (view === 'auth') {
    return <AuthPage onSuccess={handleAuthSuccess} onBack={() => setView('landing')} />;
  }

  if (view === 'manage' && managedFunnel) {
    return (
      <FunnelManagement
        funnel={managedFunnel}
        onBack={() => setView('app')}
        onEditPage={(funnelData, pageId) => {
          setFunnel(funnelData);
          setActivePageId(pageId);
          setView('editor');
        }}
      />
    );
  }

  if (view === 'editor') {
    return (
      <HintProvider>
        <CommandPalette onAction={handleCommandAction} />
        <FunnelEditor
          funnel={funnel}
          onSave={(updated) => setFunnel(updated)}
          onBack={() => setView('app')}
          onPublish={() => {
            alert("تم نشر القمع بنجاح!");
            setView('app');
          }}
        />
      </HintProvider>
    );
  }

  return (
    <HintProvider>
      <CommandPalette onAction={handleCommandAction} />
      <MainDashboard
        onLogout={handleSignOut}
        userEmail={user?.email}
        onNavigateToEditor={(data) => {
          if (data) {
            setFunnel(data);
            // Safer page selection logic
            const landing = data.pages?.find(p => p.type === 'landing');
            if (landing) {
              setActivePageId(landing.id);
            } else if (data.pages && data.pages.length > 0) {
              setActivePageId(data.pages[0].id);
            }
          } else {
            // Fallback or just switch view?
            // If navigating without data (e.g. from list), we assume funnel state is handled elsewhere (not yet implemented in previous turn)
            // But for now, if no data, we might be opening an empty editor or reusing existing logic.
            // Best to just switch view for now.
            setFunnel(prev => prev); // No-op
          }
          setView('editor');
        }}
        onNavigateToManage={(funnel) => {
          setManagedFunnel(funnel);
          setView('manage');
        }}
      />
    </HintProvider>
  );
};

export default App;
