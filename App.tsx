import React, { useState, useMemo } from 'react';
import { 
  Users, 
  FileSpreadsheet, 
  FileDown, 
  ScanLine, 
  Search, 
  Save, 
  GraduationCap, 
  CheckCircle2, 
  AlertCircle,
  LogOut,
  Keyboard,
  QrCode,
  Filter,
  ChevronRight,
  Menu,
  X,
  Zap,
  TrendingUp,
  BrainCircuit,
  AlertTriangle
} from 'lucide-react';
import { Student, GradedStudent, ViewState } from './types';
import { findStudentByCode, getAllStudents } from './services/mockData';
import { exportToExcel, exportToPDF } from './services/exportService';
import { Scanner } from './components/Scanner';
import { BarcodeGenerator } from './components/BarcodeGenerator';

const PROFESSOR_NAME = "Dr. Amrani";
const MODULE_NAME = "Algorithmique Avancée";
const ALL_STUDENTS = getAllStudents(); 

export default function App() {
  const [view, setView] = useState<ViewState>(ViewState.DASHBOARD);
  const [grades, setGrades] = useState<GradedStudent[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Grading State
  const [inputCode, setInputCode] = useState('');
  const [activeStudent, setActiveStudent] = useState<Student | null>(null);
  const [gradeInput, setGradeInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [anomalyWarning, setAnomalyWarning] = useState<string | null>(null);

  // --- AI / ADVANCED STATISTICS ---
  const stats = useMemo(() => {
    const totalStudents = ALL_STUDENTS.length;
    const gradedCount = grades.length;
    const progress = totalStudents > 0 ? (gradedCount / totalStudents) * 100 : 0;
    
    let sum = 0;
    let min = 20;
    let max = 0;
    let passed = 0;

    grades.forEach(g => {
      sum += g.grade;
      if (g.grade < min) min = g.grade;
      if (g.grade > max) max = g.grade;
      if (g.grade >= 10) passed++;
    });

    const average = gradedCount > 0 ? (sum / gradedCount) : 0;
    const successRate = gradedCount > 0 ? (passed / gradedCount) * 100 : 0;

    // AI Insight Simulation
    let insight = "Données insuffisantes";
    let insightColor = "text-slate-400";
    if (gradedCount > 5) {
      if (average > 12) { insight = "Performance Excellente"; insightColor = "text-emerald-500"; }
      else if (average < 8) { insight = "Attention: Niveau Critique"; insightColor = "text-red-500"; }
      else { insight = "Performance Standard"; insightColor = "text-indigo-400"; }
    }

    return { 
      totalStudents, gradedCount, progress, 
      average: average.toFixed(2), 
      min: gradedCount > 0 ? min : '-', 
      max: gradedCount > 0 ? max : '-',
      successRate: successRate.toFixed(0),
      insight,
      insightColor
    };
  }, [grades]);

  // Combined List
  const dashboardData = useMemo(() => {
    const normalizedSearch = searchTerm.toLowerCase();
    
    return ALL_STUDENTS.map(student => {
      const gradedInfo = grades.find(g => g.id === student.id);
      return {
        ...student,
        grade: gradedInfo?.grade,
        isGraded: !!gradedInfo,
        gradedTimestamp: gradedInfo?.timestamp,
        notes: gradedInfo?.notes
      };
    }).filter(s => 
      s.lastName.toLowerCase().includes(normalizedSearch) || 
      s.firstName.toLowerCase().includes(normalizedSearch) ||
      s.studentId.toLowerCase().includes(normalizedSearch) ||
      s.group.toLowerCase().includes(normalizedSearch)
    );
  }, [grades, searchTerm]);

  const handleLookup = (code: string) => {
    setError(null);
    setSuccessMsg(null);
    setAnomalyWarning(null);

    const student = findStudentByCode(code);
    
    if (student) {
      const alreadyGraded = grades.find(g => g.id === student.id);
      if (alreadyGraded) {
         setSuccessMsg(`Note existante: ${alreadyGraded.grade}/20`);
         setGradeInput(alreadyGraded.grade.toString());
         setNotesInput(alreadyGraded.notes || '');
      } else {
         setGradeInput('');
         setNotesInput('');
      }
      setActiveStudent(student);
      setView(ViewState.MANUAL_ENTRY);
    } else {
      setError("Code inconnu.");
      setActiveStudent(null);
    }
  };

  const handleScanSuccess = (decodedText: string) => {
    setInputCode(decodedText);
    handleLookup(decodedText);
  };

  const handleSaveGrade = (e: React.FormEvent, force: boolean = false) => {
    e.preventDefault();
    if (!activeStudent) return;
    
    const numericGrade = parseFloat(gradeInput);
    if (isNaN(numericGrade) || numericGrade < 0 || numericGrade > 20) {
      setError("Note invalide (0-20)");
      return;
    }

    // --- AI VERIFICATION MECANISM ---
    // Si c'est la première tentative (pas de forçage) et que la note est suspecte
    if (!force) {
      if (numericGrade === 0 || numericGrade === 20 || (grades.length > 5 && Math.abs(numericGrade - parseFloat(stats.average)) > 8)) {
        setAnomalyWarning(`⚠️ Vérification Intelligente : La note ${numericGrade}/20 semble atypique par rapport à la moyenne (${stats.average}). Confirmer ?`);
        return;
      }
    }

    const newGradedStudent: GradedStudent = {
      ...activeStudent,
      grade: numericGrade,
      notes: notesInput,
      timestamp: new Date().toISOString()
    };

    setGrades(prev => {
      const filtered = prev.filter(p => p.id !== activeStudent.id);
      return [newGradedStudent, ...filtered];
    });

    setSuccessMsg(`✅ Enregistré: ${numericGrade}/20`);
    setError(null);
    setAnomalyWarning(null);
    
    // Auto-reset pour enchaîner
    setActiveStudent(null);
    setInputCode('');
    setGradeInput('');
    setNotesInput('');
    
    // Si on est venu du scanner, on retourne idéalement au scanner (géré dans le composant Scanner si mode rafale)
    // Mais ici on reste en mode MANUAL_ENTRY pour voir le feedback
  };

  const handleMobileNav = (viewState: ViewState) => {
    setView(viewState);
    if (viewState === ViewState.MANUAL_ENTRY) setActiveStudent(null);
    setIsMobileMenuOpen(false);
  };

  const NavigationItems = ({ mobile = false }) => (
    <>
      <div className={`px-3 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider ${mobile ? 'mt-4' : ''}`}>Menu Principal</div>
      
      <button 
        onClick={() => handleMobileNav(ViewState.DASHBOARD)}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${view === ViewState.DASHBOARD ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'hover:bg-slate-800 hover:text-white'}`}
      >
        <Users className="w-5 h-5" />
        <span className="font-medium">Suivi Promotion</span>
      </button>
      
      <button 
         onClick={() => handleMobileNav(ViewState.MANUAL_ENTRY)}
         className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${view === ViewState.MANUAL_ENTRY ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'hover:bg-slate-800 hover:text-white'}`}
      >
        <Keyboard className="w-5 h-5" />
        <span className="font-medium">Saisie Manuelle</span>
      </button>

      <button 
         onClick={() => handleMobileNav(ViewState.SCANNER)}
         className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${view === ViewState.SCANNER ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/30' : 'hover:bg-slate-800 hover:text-white'}`}
      >
        <ScanLine className="w-5 h-5" />
        <span className="font-medium">Smart Scanner</span>
      </button>

      <div className="my-4 border-t border-slate-800 mx-2"></div>
      
      <div className="px-3 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Outils Pro</div>
      <button 
           onClick={() => handleMobileNav(ViewState.GENERATOR)}
           className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${view === ViewState.GENERATOR ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'hover:bg-slate-800 hover:text-white'}`}
         >
          <QrCode className="w-5 h-5" />
          <span className="font-medium">Étiquettes & PDF</span>
      </button>
    </>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row font-inter bg-slate-50">
      
      {/* 1. DESKTOP SIDEBAR */}
      <aside className="hidden md:flex w-64 bg-[#0f172a] text-slate-300 flex-col shrink-0 no-print h-screen sticky top-0 border-r border-slate-800">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800 bg-slate-900/50">
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-xl shadow-lg shadow-indigo-500/20">
            <GraduationCap className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-white text-lg tracking-tight">ExamGrade</h1>
            <p className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider flex items-center gap-1">
              <BrainCircuit className="w-3 h-3" /> AI Powered
            </p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
           <NavigationItems />
        </nav>

        <div className="p-4 bg-slate-950/80 backdrop-blur-sm border-t border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 p-[2px]">
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white text-xs font-bold">DA</div>
            </div>
            <div className="overflow-hidden">
              <div className="font-medium text-white text-sm truncate">{PROFESSOR_NAME}</div>
              <div className="text-xs text-emerald-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                En ligne
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. MOBILE TOP BAR */}
      <header className="md:hidden bg-[#0f172a] text-white p-4 flex items-center justify-between sticky top-0 z-30 shadow-md no-print">
         <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-1 -ml-1 text-slate-300 hover:text-white transition"
            >
              <Menu className="w-7 h-7" />
            </button>
            <div className="flex items-center gap-2">
               <span className="font-bold text-lg tracking-tight">ExamGrade</span>
            </div>
         </div>
         <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center border border-indigo-400 font-bold text-xs shadow-lg shadow-indigo-500/50">DA</div>
      </header>

      {/* MOBILE SIDEBAR */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden font-inter">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>
          <aside className="absolute left-0 top-0 bottom-0 w-3/4 max-w-xs bg-slate-900 text-slate-300 flex flex-col shadow-2xl animate-in slide-in-from-left duration-300">
            <div className="p-6 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="bg-indigo-600 p-2 rounded-lg shadow-lg">
                      <GraduationCap className="text-white w-6 h-6" />
                  </div>
                  <span className="font-bold text-white text-lg">ExamGrade</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400 hover:text-white p-1">
                  <X className="w-6 h-6" />
                </button>
            </div>
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
              <NavigationItems mobile />
            </nav>
          </aside>
        </div>
      )}

      {/* 3. MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50 relative">
        {/* Background decorative elements */}
        <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-indigo-900/10 to-transparent pointer-events-none" />

        <header className="mb-6 md:mb-8 no-print relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 md:mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 flex items-center gap-2 tracking-tight">
                {view === ViewState.DASHBOARD && "Tableau de Bord"}
                {view === ViewState.MANUAL_ENTRY && "Console de Saisie"}
                {view === ViewState.SCANNER && "Smart Scanner"}
                {view === ViewState.GENERATOR && "Impressions Pro"}
              </h2>
              <p className="text-slate-500 font-medium mt-1 flex items-center gap-2">
                <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-xs font-bold uppercase">{MODULE_NAME}</span>
                <span className="text-slate-400 text-sm">• Session 2026</span>
              </p>
            </div>
            
            {/* Stats Card */}
            <div className="flex items-center gap-4 bg-white/80 backdrop-blur p-3 rounded-2xl shadow-sm border border-slate-200/60 w-full md:w-auto">
               <div className="px-4 border-r border-slate-100">
                 <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Moyenne</div>
                 <div className="text-2xl font-black text-slate-800">{stats.average}</div>
               </div>
               <div className="px-4 border-r border-slate-100">
                 <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Réussite</div>
                 <div className="text-2xl font-black text-emerald-600">{stats.successRate}%</div>
               </div>
               <div className="px-2">
                 <div className="flex flex-col items-end">
                    <div className={`text-xs font-bold flex items-center gap-1 ${stats.insightColor}`}>
                      <BrainCircuit className="w-3 h-3" />
                      {stats.insight}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">{stats.gradedCount} / {stats.totalStudents} copies</div>
                 </div>
               </div>
            </div>
          </div>
        </header>

        {view === ViewState.SCANNER && (
          <Scanner 
            onScanSuccess={handleScanSuccess} 
            onClose={() => setView(ViewState.DASHBOARD)} 
            lastScannedCode={inputCode}
          />
        )}

        {view === ViewState.GENERATOR && <BarcodeGenerator />}

        {view === ViewState.MANUAL_ENTRY && (
          <div className="max-w-4xl mx-auto space-y-6 relative z-10">
            {/* Search Bar with AI feel */}
            <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-200 p-1">
              <form onSubmit={(e) => { e.preventDefault(); handleLookup(inputCode); }} className="flex items-center gap-2 p-1">
                  <div className="relative flex-1 bg-slate-50 rounded-xl transition-all focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/20">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Zap className="h-5 w-5 text-indigo-500" />
                    </div>
                    <input 
                      type="text" 
                      value={inputCode}
                      onChange={(e) => setInputCode(e.target.value)}
                      placeholder="Scanner ou saisir code examen..."
                      className="block w-full pl-12 pr-4 py-4 bg-transparent border-none focus:ring-0 font-mono text-lg placeholder-slate-400"
                      autoFocus
                    />
                  </div>
                  <button 
                    type="button"
                    onClick={() => setView(ViewState.SCANNER)}
                    className="bg-slate-900 text-white p-4 rounded-xl hover:bg-slate-800 transition shadow-lg shadow-slate-900/20 flex items-center gap-2"
                  >
                    <ScanLine className="w-6 h-6" />
                    <span className="hidden sm:inline font-bold">SCAN</span>
                  </button>
              </form>
            </div>

            {/* Notifications */}
            {error && (
              <div className="animate-in slide-in-from-top-2 flex items-center gap-3 bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 shadow-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span className="font-medium">{error}</span>
              </div>
            )}
            
            {/* Grading Interface */}
            {activeStudent ? (
              <div className="flex flex-col md:flex-row gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Student Card */}
                <div className="w-full md:w-1/3 bg-white rounded-2xl shadow-xl shadow-indigo-100 border border-indigo-50 overflow-hidden">
                   <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 text-white relative overflow-hidden">
                      <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
                      <div className="relative z-10">
                        <div className="text-indigo-200 text-xs font-bold uppercase tracking-wider mb-2">Étudiant Identifié</div>
                        <h3 className="font-bold text-2xl leading-tight">{activeStudent.lastName}</h3>
                        <h3 className="text-xl font-light opacity-90">{activeStudent.firstName}</h3>
                      </div>
                   </div>
                   <div className="p-6 space-y-4">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                        <span className="text-sm text-slate-500">Matricule</span>
                        <span className="font-mono font-bold text-slate-700">{activeStudent.studentId}</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                        <span className="text-sm text-slate-500">Groupe</span>
                        <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold">{activeStudent.group}</span>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-center">
                         <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">Code Examen</div>
                         <div className="font-mono text-lg font-bold text-indigo-600 tracking-wider">{activeStudent.examCode}</div>
                      </div>
                   </div>
                </div>

                {/* Input Form */}
                <div className="flex-1 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-6 md:p-8 relative">
                   <form onSubmit={(e) => handleSaveGrade(e, false)}>
                      <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-indigo-500" /> Saisie de la Note
                      </h3>

                      {anomalyWarning && (
                         <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col gap-3 animate-pulse">
                            <div className="flex items-start gap-3">
                              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                              <p className="text-sm text-amber-800 font-medium">{anomalyWarning}</p>
                            </div>
                            <div className="flex gap-2 pl-8">
                               <button 
                                 type="button" 
                                 onClick={(e) => handleSaveGrade(e, true)}
                                 className="bg-amber-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-amber-700 transition"
                               >
                                 Confirmer quand même
                               </button>
                               <button 
                                 type="button" 
                                 onClick={() => setAnomalyWarning(null)}
                                 className="text-amber-700 px-3 py-1.5 text-xs font-bold hover:bg-amber-100 rounded-lg"
                               >
                                 Corriger
                               </button>
                            </div>
                         </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                         <div className="relative group">
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Note / 20</label>
                            <input 
                              type="number" 
                              step="0.25"
                              value={gradeInput}
                              onChange={(e) => setGradeInput(e.target.value)}
                              className="w-full text-5xl font-black p-4 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:bg-white outline-none transition-all text-center text-slate-800"
                              placeholder="--"
                              autoFocus
                            />
                            <div className="absolute top-10 right-4 text-slate-300 text-lg font-bold select-none">/20</div>
                         </div>
                         <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Observations</label>
                            <textarea 
                              value={notesInput}
                              onChange={(e) => setNotesInput(e.target.value)}
                              className="w-full h-[88px] p-3 border-2 border-slate-200 rounded-xl focus:border-indigo-500 outline-none text-sm bg-slate-50 resize-none transition-all"
                              placeholder="R.A.S..."
                            />
                         </div>
                      </div>

                      <div className="flex items-center gap-4">
                         <button 
                           type="button"
                           onClick={() => { setActiveStudent(null); setInputCode(''); setAnomalyWarning(null); }}
                           className="px-6 py-4 rounded-xl font-bold text-slate-500 hover:bg-slate-50 transition"
                         >
                           Annuler
                         </button>
                         <button 
                           type="submit"
                           className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-indigo-200 transition-all transform hover:scale-[1.01] flex justify-center items-center gap-2"
                         >
                           <Save className="w-5 h-5" />
                           Valider la Note
                         </button>
                      </div>
                   </form>
                </div>
              </div>
            ) : (
              <div className="text-center py-20 bg-white/50 border-2 border-dashed border-slate-200 rounded-3xl">
                 <div className="bg-indigo-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ScanLine className="w-10 h-10 text-indigo-300" />
                 </div>
                 <h3 className="text-xl font-bold text-slate-400">En attente de scan...</h3>
                 <p className="text-slate-400 text-sm mt-2">Utilisez le scanner ou saisissez un code manuellement</p>
              </div>
            )}
          </div>
        )}

        {view === ViewState.DASHBOARD && (
          <div className="space-y-6 animate-in fade-in duration-300 relative z-10">
             
             {/* Toolbar */}
             <div className="flex flex-col md:flex-row justify-between gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
                <div className="relative w-full md:w-96">
                   <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                   <input 
                      type="text" 
                      placeholder="Rechercher un étudiant..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 text-sm border-none rounded-xl focus:ring-0 bg-transparent"
                   />
                </div>
                
                <div className="flex gap-2 p-1 w-full md:w-auto overflow-x-auto">
                    <button 
                      onClick={() => setView(ViewState.SCANNER)}
                      className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md transition whitespace-nowrap"
                    >
                      <ScanLine className="w-4 h-4" /> Scanner
                    </button>
                    <div className="w-px bg-slate-200 my-1 mx-1"></div>
                    <button 
                      onClick={() => exportToExcel(grades, MODULE_NAME)}
                      className="flex items-center gap-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-4 py-2.5 rounded-xl text-sm font-bold transition whitespace-nowrap"
                    >
                      <FileSpreadsheet className="w-4 h-4" /> Excel
                    </button>
                    <button 
                      onClick={() => exportToPDF(grades, MODULE_NAME, PROFESSOR_NAME)}
                      className="flex items-center gap-2 bg-rose-50 text-rose-700 hover:bg-rose-100 px-4 py-2.5 rounded-xl text-sm font-bold transition whitespace-nowrap"
                    >
                      <FileDown className="w-4 h-4" /> PDF
                    </button>
                </div>
             </div>

             {/* DATA TABLE */}
             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                 <div className="overflow-x-auto max-h-[600px]">
                   <table className="w-full text-left border-collapse">
                     <thead className="bg-slate-50 sticky top-0 z-10">
                       <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 font-bold tracking-wider">
                         <th className="px-6 py-4">Étudiant</th>
                         <th className="px-6 py-4">Groupe</th>
                         <th className="px-6 py-4 text-center">Note</th>
                         <th className="px-6 py-4 text-center">Status</th>
                         <th className="px-6 py-4 text-right">Action</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-50">
                       {dashboardData.map((student) => (
                           <tr key={student.id} className={`group transition-colors ${student.isGraded ? 'bg-slate-50/50 hover:bg-white' : 'hover:bg-slate-50'}`}>
                             <td className="px-6 py-4">
                               <div className="font-bold text-slate-800">{student.lastName} {student.firstName}</div>
                               <div className="text-xs text-slate-400 font-mono mt-0.5">{student.studentId} • {student.examCode}</div>
                             </td>
                             <td className="px-6 py-4">
                               <span className="bg-white text-slate-600 px-2 py-1 rounded text-xs font-bold border border-slate-200 shadow-sm">
                                 {student.group}
                               </span>
                             </td>
                             <td className="px-6 py-4 text-center">
                               {student.isGraded ? (
                                 <span className={`inline-block w-16 py-1.5 rounded-lg font-black text-sm border ${
                                   (student.grade || 0) >= 10 
                                     ? 'bg-emerald-100/50 text-emerald-700 border-emerald-200' 
                                     : 'bg-red-50 text-red-600 border-red-100'
                                 }`}>
                                   {(student.grade || 0).toFixed(2)}
                                 </span>
                               ) : (
                                 <span className="text-slate-200 font-black text-xl">--</span>
                               )}
                             </td>
                             <td className="px-6 py-4 text-center">
                                {student.isGraded ? (
                                  <div className="flex items-center justify-center gap-1.5 text-emerald-600">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                    <span className="text-xs font-bold uppercase">Noté</span>
                                  </div>
                                ) : (
                                  <div className="flex items-center justify-center gap-1.5 text-slate-400">
                                    <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                                    <span className="text-xs font-medium uppercase">En attente</span>
                                  </div>
                                )}
                             </td>
                             <td className="px-6 py-4 text-right">
                               <button 
                                 onClick={() => { setInputCode(student.examCode); handleLookup(student.examCode); }}
                                 className="opacity-0 group-hover:opacity-100 transition-opacity bg-indigo-50 text-indigo-600 hover:bg-indigo-100 px-3 py-1.5 rounded-lg text-xs font-bold"
                               >
                                 {student.isGraded ? 'Modifier' : 'Saisir'}
                               </button>
                             </td>
                           </tr>
                         ))}
                     </tbody>
                   </table>
                 </div>
             </div>
          </div>
        )}
      </main>
    </div>
  );
}