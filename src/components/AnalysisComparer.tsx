import React, { useState, useEffect } from "react";
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer, 
  Legend, 
  Tooltip 
} from "recharts";
import { 
  Brain, 
  Heart, 
  Zap, 
  Sparkles, 
  GitCompare, 
  User, 
  ArrowRightLeft, 
  HelpCircle,
  TrendingUp,
  Award
} from "lucide-react";
import { Profile, MorphoReport } from "../types";
import elenaFallbackImg from "../assets/images/archetype_elena_1795693466021.jpg";

const comparerTranslations = {
  es: {
    title: "COMPARADOR GEOMÉTRICO FACIAL",
    subtitle: "Contrasta la dominancia de las tres zonas de Louis Corman y el diseño temperamental de dos sujetos en tiempo real.",
    subjectALabel: "Sujeto / Fisiotipo A",
    subjectBLabel: "Sujeto / Fisiotipo B",
    currentScan: "Mi Escaneo Activo",
    zoneComparison: "Perfil de Intensidad de Zonas",
    intellectualLabel: "Intelectual (Cerebral)",
    emotionalLabel: "Emocional (Socio-Relacional)",
    instinctiveLabel: "Instintivo (Vital-Práctico)",
    shapeLabel: "Estructura Ósea",
    typeLabel: "Adaptabilidad Dinámica",
    tempLabel: "Asociación Temperamental",
    radarTitle: "Envolvente Biométrica de Zonas",
    structuralDiff: "Análisis Diferencial",
    comparisonTitle: "Dinámica Diferencial de Temperamentos",
    strengthDiff: "Fortalezas Diferenciales",
    noData: "Realiza un análisis o selecciona un arquetipo para comenzar a comparar.",
    scoreA: "Sujeto A",
    scoreB: "Sujeto B",
    zoneTitle: "Zonas de Corman",
    valueLabel: "Fuerza",
    conclHeader: "CONCLUSIÓN DE CONTEXTO FISIOGNÓMICO",
    diffIntellectual: "Sujeto A posee mayor enfoque conceptual, abstracción estratégica e imaginación teórica. Sujeto B destaca en un ritmo más pragmático o práctico.",
    diffEmotional: "Sujeto A muestra mayor apertura y adaptabilidad social (empatía receptora). Sujeto B prioriza mayor selectividad defensiva o contención relacional.",
    diffInstinctive: "Sujeto A dispone de una superior reserva de energía física, resistencia material, vigor e instinto realizador. Sujeto B actúa guiado por motivaciones mentales o emocionales primarias.",
    similarIntellectual: "Ambos comparten niveles muy equiparados de intensidad cerebral y procesamiento analítico intelectual.",
    similarEmotional: "Ambas estructuras demuestran una empatía emocional y reciprocidad social muy semejante.",
    similarInstinctive: "Los dos perfiles exhiben igual empuje instintivo, control del territorio y tenacidad material.",
    generalContrast: "El cruce de temperamentos revela dos tipologías morfológicas ricas en complementariedad: uno actúa como el motor de ideas y el otro asegura el anclaje físico y la viabilidad pragmática.",
  },
  en: {
    title: "FACIAL GEOPHYSICAL COMPARER",
    subtitle: "Contrast Louis Corman's three facial zones and temperamental design of two subjects in real-time.",
    subjectALabel: "Subject / Physiotype A",
    subjectBLabel: "Subject / Physiotype B",
    currentScan: "My Active Scan",
    zoneComparison: "Zone Intensity Profile",
    intellectualLabel: "Intellectual (Cerebral)",
    emotionalLabel: "Emotional (Socio-Relational)",
    instinctiveLabel: "Instinctive (Vital-Practical)",
    shapeLabel: "Skeletal Shape",
    typeLabel: "Dynamic Adaptability",
    tempLabel: "Temperament Profile",
    radarTitle: "Zone Biometric Envelope",
    structuralDiff: "Differential Analysis",
    comparisonTitle: "Temperamental Contrast Dynamics",
    strengthDiff: "Differential Strengths",
    noData: "Perform an analysis or select an archetype to start comparing.",
    scoreA: "Subject A",
    scoreB: "Subject B",
    zoneTitle: "Corman Zones",
    valueLabel: "Strength",
    conclHeader: "PHYSIOGNOMIC CONTEXT CONCLUSION",
    diffIntellectual: "Subject A has stronger conceptual focus, strategic abstraction, and theoretical imagination. Subject B operates with a more pragmatic or step-by-step pace.",
    diffEmotional: "Subject A exhibits higher open relational adaptation (empathic receiver). Subject B prioritizes selective filtering or social containment.",
    diffInstinctive: "Subject A possesses superior physical energy reserve, material endurance, and execution drive. Subject B acts based on primary cognitive or emotional targets.",
    similarIntellectual: "Both share very similar levels of cerebral intensity and analytical intellectual processing.",
    similarEmotional: "Both structures display comparable emotional empathy and relation-building dynamics.",
    similarInstinctive: "Both profiles exhibit matching instinctive drive, territorial defense, and practical tenacity.",
    generalContrast: "This temperamental cross reveals two morphological types rich in complementarity: one serves as the vision generator while the other secures ground stability and execution viability.",
  },
  fr: {
    title: "COMPARATEUR GÉOMÉTRIQUE FACIAL",
    subtitle: "Comparez la dominance des trois zones de Louis Corman et le profil de tempérament de deux sujets en temps réel.",
    subjectALabel: "Sujet / Physiotype A",
    subjectBLabel: "Sujet / Physiotype B",
    currentScan: "Mon scan actif",
    zoneComparison: "Profil d'Intensité des Zones",
    intellectualLabel: "Intellectuel (Cérébral)",
    emotionalLabel: "Émotionnel (Socio-Relationnel)",
    instinctiveLabel: "Instinctif (Vital-Pratique)",
    shapeLabel: "Structure Osseuse",
    typeLabel: "Adaptabilité Dynamique",
    tempLabel: "Profil de Tempérament",
    radarTitle: "Enveloppe Biométrique de Zones",
    structuralDiff: "Analyse Différentielle",
    comparisonTitle: "Dynamique des Tempéraments",
    strengthDiff: "Forces Différentielles",
    noData: "Effectuez une analyse ou sélectionnez un archétype pour commencer à comparer.",
    scoreA: "Sujet A",
    scoreB: "Sujet B",
    zoneTitle: "Zones Corman",
    valueLabel: "Force",
    conclHeader: "CONCLUSION DE CONTEXTE MORPHOLOGIQUE",
    diffIntellectual: "Le Sujet A possède une plus grande concentration conceptuelle, une abstraction stratégique et une imagination théorique. Le Sujet B privilégie un rythme plus pragmatique.",
    diffEmotional: "Le Sujet A montre une plus grande ouverture et adaptabilité sociale (empathie réceptrice). Le Sujet B donne la priorité à la sélectivité défensive ou à la réserve.",
    diffInstinctive: "Le Sujet A dispose d'une réserve supérieure d'énergie physique, de résistance matérielle et de réalisation. Le Sujet B agit guidé par des motivations cérébrales ou émotionnelles.",
    similarIntellectual: "Les deux partagent des niveaux très équivalents d'intensité cérébrale et de traitement d'idées.",
    similarEmotional: "Les deux structures démontrent une empathie relationnelle et une réciprocité sociale très similaires.",
    similarInstinctive: "Les deux profils affichent le même dynamisme instinctif, la même défense territoriale et ténacité.",
    generalContrast: "Ce croisement de tempéraments révèle deux typologies morphologiques riches en complémentarité: l'un agit comme moteur d'idées tandis que l'autre garantit l'ancrage concret et la viabilité pratique.",
  }
};

export interface ScanOption {
  id: string;
  name: string;
  img: string;
  report: MorphoReport;
}

interface AnalysisComparerProps {
  language: "es" | "en" | "fr";
  scans: ScanOption[];
  customReport: MorphoReport | null;
}

export default function AnalysisComparer({ language, scans, customReport }: AnalysisComparerProps) {
  const t = comparerTranslations[language] || comparerTranslations["es"];

  // Create selectable options list
  // First option is the custom analysis if representing a custom report
  const [selectedAId, setSelectedAId] = useState<string>("custom");
  const [selectedBId, setSelectedBId] = useState<string>(scans[0]?.id || "");

  // Update selection if scans change or custom report is added
  useEffect(() => {
    if (customReport) {
      setSelectedAId("custom");
    }
    if (scans.length > 0 && !selectedBId) {
      setSelectedBId(scans[0].id);
    }
  }, [customReport, scans]);

  // Helper inside to retrieve Subject Details (Name, Image, Report data)
  const getSubjectDetails = (id: string): { name: string; img: string; report: MorphoReport } | null => {
    if (id === "custom") {
      if (!customReport) return null;
      // Look if we have this exact report in scans list to reuse the face image
      const matchedScan = scans.find(s => s.report.faceShape === customReport.faceShape && s.report.overallType === customReport.overallType);
      return {
        name: t.currentScan,
        img: matchedScan ? matchedScan.img : elenaFallbackImg,
        report: customReport
      };
    }
    const found = scans.find(s => s.id === id);
    if (found) {
      return {
        name: found.name,
        img: found.img,
        report: found.report
      };
    }
    return null;
  };

  const subjectA = getSubjectDetails(selectedAId) || (customReport ? { name: t.currentScan, img: scans[0]?.img || elenaFallbackImg, report: customReport } : (scans[0] ? { name: scans[0].name, img: scans[0].img, report: scans[0].report } : null));
  const subjectB = getSubjectDetails(selectedBId) || (scans[0] ? { name: scans[0].name, img: scans[0].img, report: scans[0].report } : (scans[1] ? { name: scans[1].name, img: scans[1].img, report: scans[1].report } : null));

  if (!subjectA || !subjectB) {
    return (
      <div className="bg-[#0B1120]/90 border-2 border-teal-400/60 p-6 rounded-2xl text-center space-y-2 text-sky-200/75 shadow-[0_0_24px_-8px_rgba(45,212,191,0.25)]">
        <GitCompare className="w-8 h-8 text-cyan-500 mx-auto" />
        <p className="text-xs font-mono">{t.noData}</p>
      </div>
    );
  }

  // Map raw scores for recharts radar
  const radarData = [
    {
      subject: t.intellectualLabel,
      A: subjectA.report.zones.intellectual.score,
      B: subjectB.report.zones.intellectual.score,
    },
    {
      subject: t.emotionalLabel,
      A: subjectA.report.zones.emotional.score,
      B: subjectB.report.zones.emotional.score,
    },
    {
      subject: t.instinctiveLabel,
      A: subjectA.report.zones.instinctive.score,
      B: subjectB.report.zones.instinctive.score,
    }
  ];

  // Dynamic contrast narratives generator
  const getDynamicContrast = () => {
    const diffTexts: string[] = [];
    const scoreDiffIntellectual = subjectA.report.zones.intellectual.score - subjectB.report.zones.intellectual.score;
    const scoreDiffEmotional = subjectA.report.zones.emotional.score - subjectB.report.zones.emotional.score;
    const scoreDiffInstinctive = subjectA.report.zones.instinctive.score - subjectB.report.zones.instinctive.score;

    if (Math.abs(scoreDiffIntellectual) > 15) {
      diffTexts.push(scoreDiffIntellectual > 0 ? t.diffIntellectual : t.diffIntellectual.replace("A", "B").replace("B", "A"));
    } else {
      diffTexts.push(t.similarIntellectual);
    }

    if (Math.abs(scoreDiffEmotional) > 15) {
      diffTexts.push(scoreDiffEmotional > 0 ? t.diffEmotional : t.diffEmotional.replace("A", "B").replace("B", "A"));
    } else {
      diffTexts.push(t.similarEmotional);
    }

    if (Math.abs(scoreDiffInstinctive) > 15) {
      diffTexts.push(scoreDiffInstinctive > 0 ? t.diffInstinctive : t.diffInstinctive.replace("A", "B").replace("B", "A"));
    } else {
      diffTexts.push(t.similarInstinctive);
    }

    return diffTexts;
  };

  const contrasts = getDynamicContrast();

  return (
    <div className="bg-[#0B1120]/90 border-2 border-teal-400/65 rounded-2xl p-4 sm:p-6 space-y-6 shadow-[0_0_28px_-8px_rgba(45,212,191,0.25)]" id="analysis-comparer-root">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-teal-400/30 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-mono text-[#22D3EE] bg-[#22D3EE]/10 px-2.5 py-0.5 rounded-md border border-[#22D3EE]/45 uppercase font-bold tracking-widest inline-block">
              COMPARATOR LAB
            </span>
            <Sparkles className="w-3.5 h-3.5 text-[#22D3EE]" />
          </div>
          <h3 className="text-xl font-semibold text-cyan-50 font-serif tracking-tight">
            {t.title}
          </h3>
          <p className="text-xs text-sky-200/75 font-sans leading-relaxed max-w-xl">
            {t.subtitle}
          </p>
        </div>
        <div className="bg-[#070B14] p-2 rounded-xl border border-teal-400/45 flex items-center shrink-0">
          <ArrowRightLeft className="w-4 h-4 text-[#22D3EE]" />
        </div>
      </div>

      {/* Selectors grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="comparer-selectors-row">
        
        {/* Selector Subject A */}
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-[#22D3EE] flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            <span>{t.subjectALabel}</span>
          </label>
          <select
            value={selectedAId}
            onChange={(e) => setSelectedAId(e.target.value)}
            className="w-full bg-[#070B14] border border-cyan-400/50 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#22D3EE] transition-colors cursor-pointer font-sans"
            id="selector-subject-a"
          >
            {customReport && (
              <option value="custom">⭐️ {t.currentScan} ({customReport.faceShape})</option>
            )}
            {scans.map(s => (
              <option key={`a-${s.id}`} value={s.id}>{s.name} ({s.report.faceShape})</option>
            ))}
          </select>
        </div>

        {/* Selector Subject B */}
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-teal-300 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            <span>{t.subjectBLabel}</span>
          </label>
          <select
            value={selectedBId}
            onChange={(e) => setSelectedBId(e.target.value)}
            className="w-full bg-[#070B14] border border-teal-400/50 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-400 transition-colors cursor-pointer font-sans"
            id="selector-subject-b"
          >
            {customReport && selectedAId !== "custom" && (
              <option value="custom">⭐️ {t.currentScan} ({customReport.faceShape})</option>
            )}
            {scans.map(s => (
              <option key={`b-${s.id}`} value={s.id}>{s.name} ({s.report.faceShape})</option>
            ))}
          </select>
        </div>

      </div>

      {/* Comparison visual interface: Grid with overlap chart and side-by-side elements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="comparer-content-grid">
        
        {/* Left column (Visual Radar Chart) - span 5 */}
        <div className="lg:col-span-5 bg-[#070B14]/75 p-4 rounded-2xl border border-cyan-400/45 flex flex-col justify-between space-y-4" id="comparer-radar-card">
          <div className="flex justify-between items-center border-b border-cyan-400/25 pb-2.5">
            <span className="text-[10px] font-mono text-sky-100/90 font-bold uppercase tracking-wider">
              {t.radarTitle}
            </span>
            <span className="text-[9px] font-mono text-sky-200/75 bg-[#0B1120] px-2 py-0.5 rounded border border-cyan-400/35">
              Corman Biometrics
            </span>
          </div>

          {/* Overlapping Radar Chart */}
          <div className="h-64 sm:h-72 w-full flex items-center justify-center" id="overlapping-radar-container">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="#1E293B" strokeWidth={1} strokeDasharray="3 3" />
                <PolarAngleAxis 
                  dataKey="subject" 
                  tick={{ fill: '#CBD5E1', fontSize: 10, fontFamily: 'IBM Plex Mono, monospace', fontWeight: 'bold' }} 
                />
                <PolarRadiusAxis 
                  angle={30} 
                  domain={[10, 100]} 
                  tick={{ fill: '#64748B', fontSize: 8 }}
                  axisLine={false}
                />
                
                {/* Subject A: Champagne Gold */}
                <Radar
                  name={subjectA.name.split(" ")[0]}
                  dataKey="A"
                  stroke="#22D3EE"
                  fill="#22D3EE"
                  fillOpacity={0.25}
                  strokeWidth={2}
                />
                
                {/* Subject B: Luminous Teal */}
                <Radar
                  name={subjectB.name.split(" ")[0]}
                  dataKey="B"
                  stroke="#2DD4BF"
                  fill="#2DD4BF"
                  fillOpacity={0.25}
                  strokeWidth={2}
                />

                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0B1120', 
                    borderColor: 'rgba(34,211,238,0.45)',
                    borderRadius: '12px',
                    fontSize: '11px',
                    color: '#F8FAFC',
                    fontFamily: 'IBM Plex Mono, monospace'
                  }}
                />
                <Legend 
                  wrapperStyle={{ fontSize: '10px', fontFamily: 'IBM Plex Mono, monospace', paddingTop: '10px' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="text-[10px] text-sky-200/75 leading-normal bg-[#0B1120]/80 p-2.5 rounded-lg border border-cyan-400/25 text-center font-mono">
             ⚡ {language === "es" ? "Los polígonos superpuestos muestran expansión vs contracción estructural." : language === "fr" ? "Les polygones superposés montrent l'expansion vs la rétraction structurelle." : "Overlapping polygons show structural expansion vs contraction areas."}
          </div>
        </div>

        {/* Right column (Metrics & Differential qualitative contrast table) - span 7 */}
        <div className="lg:col-span-7 space-y-4" id="comparer-metrics-col">
          
          {/* Side-by-Side core biometric properties comparison card */}
          <div className="bg-[#070B14]/70 border border-sky-400/45 rounded-2xl p-4 sm:p-5 space-y-4" id="side-by-side-quick-metrics">
            
            {/* Visual Header card */}
            <div className="grid grid-cols-3 gap-2 border-b border-white/[0.08] pb-3 text-center">
              <div className="text-left">
                <span className="text-[9px] font-mono text-sky-200/75 uppercase tracking-widest">PROP</span>
              </div>
              <div className="border-l border-white/[0.08] pl-2">
                <div className="flex items-center justify-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE]" />
                  <span className="text-[10px] font-bold font-mono text-[#67E8F9] tracking-wide truncate block max-w-[90px]">
                    {subjectA.name.split(" ")[0]}
                  </span>
                </div>
              </div>
              <div className="border-l border-white/[0.08] pl-2">
                <div className="flex items-center justify-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                  <span className="text-[10px] font-bold font-mono text-teal-300 tracking-wide truncate block max-w-[90px]">
                    {subjectB.name.split(" ")[0]}
                  </span>
                </div>
              </div>
            </div>

            {/* Shape Attribute Row */}
            <div className="grid grid-cols-3 gap-2 py-1 items-center border-b border-white/[0.06] text-xs text-center">
              <div className="text-left text-sky-200/75 font-mono text-[10px] uppercase font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                <span>{t.shapeLabel}</span>
              </div>
              <div className="font-serif text-sm font-semibold text-white">
                {subjectA.report.faceShape}
              </div>
              <div className="font-serif text-sm font-semibold text-white border-l border-white/[0.06]">
                {subjectB.report.faceShape}
              </div>
            </div>

            {/* Type/Adaptability Row */}
            <div className="grid grid-cols-3 gap-2 py-1 items-center border-b border-white/[0.06] text-xs text-center">
              <div className="text-left text-sky-200/75 font-mono text-[10px] uppercase font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                <span>{t.typeLabel}</span>
              </div>
              <div className="font-sans text-sky-100/90 text-[11px] leading-tight">
                {subjectA.report.overallType}
              </div>
              <div className="font-sans text-sky-100/90 text-[11px] leading-tight border-l border-white/[0.06]">
                {subjectB.report.overallType}
              </div>
            </div>

            {/* Temperament profile Row */}
            <div className="grid grid-cols-3 gap-2 py-1 items-center border-b border-white/[0.06] text-xs text-center">
              <div className="text-left text-sky-200/75 font-mono text-[10px] uppercase font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                <span>{t.tempLabel}</span>
              </div>
              <div className="font-mono text-[#67E8F9] text-[11px] font-bold">
                {subjectA.report.temperament}
              </div>
              <div className="font-mono text-teal-300 text-[11px] font-bold border-l border-white/[0.06]">
                {subjectB.report.temperament}
              </div>
            </div>

            {/* Zone Percentages details alignment */}
            <div className="pt-2 space-y-2.5" id="zone-percentage-detail-bars">
              
              {/* Intellectual bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-sky-100/90">
                  <span className="flex items-center gap-1.5"><Brain className="w-3.5 h-3.5 text-sky-400" /> {t.intellectualLabel}</span>
                  <span className="space-x-2 tabular-nums">
                    <strong className="text-[#67E8F9]">{subjectA.report.zones.intellectual.score}%</strong>
                    <span className="text-slate-600">|</span>
                    <strong className="text-teal-300">{subjectB.report.zones.intellectual.score}%</strong>
                  </span>
                </div>
                <div className="h-1.5 bg-[#0B1120] rounded-full flex overflow-hidden border border-white/[0.06]">
                  <div 
                    style={{ width: `${subjectA.report.zones.intellectual.score}%` }} 
                    className="h-full bg-[#22D3EE] rounded-l-full opacity-75" 
                  />
                  <div 
                    style={{ width: `${subjectB.report.zones.intellectual.score}%` }} 
                    className="h-full bg-teal-400 rounded-r-full opacity-75" 
                  />
                </div>
              </div>

              {/* Emotional bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-sky-100/90">
                  <span className="flex items-center gap-1.5"><Heart className="w-3.5 h-3.5 text-rose-400" /> {t.emotionalLabel}</span>
                  <span className="space-x-2 tabular-nums">
                    <strong className="text-[#67E8F9]">{subjectA.report.zones.emotional.score}%</strong>
                    <span className="text-slate-600">|</span>
                    <strong className="text-teal-300">{subjectB.report.zones.emotional.score}%</strong>
                  </span>
                </div>
                <div className="h-1.5 bg-[#0B1120] rounded-full flex overflow-hidden border border-white/[0.06]">
                  <div 
                    style={{ width: `${subjectA.report.zones.emotional.score}%` }} 
                    className="h-full bg-[#22D3EE] rounded-l-full opacity-75" 
                  />
                  <div 
                    style={{ width: `${subjectB.report.zones.emotional.score}%` }} 
                    className="h-full bg-teal-400 rounded-r-full opacity-75" 
                  />
                </div>
              </div>

              {/* Instinctive bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-sky-100/90">
                  <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-[#22D3EE]" /> {t.instinctiveLabel}</span>
                  <span className="space-x-2 tabular-nums">
                    <strong className="text-[#67E8F9]">{subjectA.report.zones.instinctive.score}%</strong>
                    <span className="text-slate-600">|</span>
                    <strong className="text-teal-300">{subjectB.report.zones.instinctive.score}%</strong>
                  </span>
                </div>
                <div className="h-1.5 bg-[#0B1120] rounded-full flex overflow-hidden border border-white/[0.06]">
                  <div 
                    style={{ width: `${subjectA.report.zones.instinctive.score}%` }} 
                    className="h-full bg-[#22D3EE] rounded-l-full opacity-75" 
                  />
                  <div 
                    style={{ width: `${subjectB.report.zones.instinctive.score}%` }} 
                    className="h-full bg-teal-400 rounded-r-full opacity-75" 
                  />
                </div>
              </div>

            </div>

          </div>

          {/* Differential Qualitative details list */}
          <div className="bg-[#070B14]/70 border border-emerald-400/45 rounded-2xl p-4 sm:p-5 space-y-4" id="comparer-qualitative-card">
            <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-sky-50 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#22D3EE]" />
              <span>{t.structuralDiff}</span>
            </h4>

            <div className="space-y-3" id="contrasts-narrative-box">
              {contrasts.map((text, idx) => (
                <div key={idx} className="flex gap-2.5 items-start text-xs text-sky-100/90 leading-relaxed font-sans" id={`contrast-text-line-${idx}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE] shrink-0 mt-2" />
                  <p>{text}</p>
                </div>
              ))}
            </div>

            {/* General integration conclusion */}
            <div className="border-t border-white/[0.08] pt-4 mt-2" id="comparer-general-conclusion-box">
              <span className="text-[9px] font-mono text-[#22D3EE] font-bold block uppercase tracking-wider mb-1.5">
                {t.conclHeader}
              </span>
              <p className="text-xs text-sky-100/90 leading-relaxed font-serif italic" id="conclusion-summary-text">
                {t.generalContrast}
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
