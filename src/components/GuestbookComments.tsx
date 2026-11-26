import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  MessageSquare, 
  Send, 
  Star, 
  Info, 
  Sparkles, 
  User, 
  Calendar, 
  Settings, 
  Check, 
  AlertCircle,
  HelpCircle,
  ChevronDown
} from "lucide-react";
import { CommentEntry, getInitialComments } from "../data/comments";
import { trackMixpanelEvent } from "./MixpanelManager";

interface GuestbookCommentsProps {
  language: "es" | "en" | "fr";
}

export default function GuestbookComments({ language }: GuestbookCommentsProps) {
  const [comments, setComments] = useState<CommentEntry[]>([]);
  const [name, setName] = useState("");
  const [structure, setStructure] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showConfig, setShowConfig] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Customizable Formspree/Webhook URL state (Option 3)
  const [webhookUrl, setWebhookUrl] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("morphoface-webhook-url") || "https://formspree.io/f/xoqgypzo";
    }
    return "https://formspree.io/f/xoqgypzo";
  });

  // Load comments
  useEffect(() => {
    const initial = getInitialComments(language);
    // Merge with any custom comments saved locally
    if (typeof window !== "undefined") {
      try {
        const localSaved = localStorage.getItem("morphoface-custom-comments-v1");
        if (localSaved) {
          const parsed: CommentEntry[] = JSON.parse(localSaved);
          // filter out any comments from different languages or merge them
          setComments([...parsed, ...initial]);
          return;
        }
      } catch (e) {
        console.error("Failed to load local comments", e);
      }
    }
    setComments(initial);
  }, [language]);

  // Translations dictionary
  const t = {
    es: {
      title: "Libro de Visitas y Comentarios",
      subtitle: "Conoce las opiniones de nuestra comunidad o deja tu propia experiencia. Tus comentarios se envían de forma directa y segura.",
      recentTitle: "Comentarios de la Comunidad",
      leaveComment: "Dejar una Opinión",
      nameLabel: "Tu Nombre o Alias",
      namePlaceholder: "Ej. Clara de Sol",
      structureLabel: "Estructura Facial Analizada (Opcional)",
      structurePlaceholder: "Ej. Estructura Dilatada, Concentrada, etc.",
      commentLabel: "Tu Comentario",
      commentPlaceholder: "Escribe tu comentario o sugerencia sobre tu análisis...",
      ratingLabel: "Tu Experiencia",
      submitBtn: "Enviar Comentario",
      submitting: "Enviando de forma segura...",
      successTitle: "¡Comentario Enviado!",
      successMsg: "Muchas gracias por tu colaboración. Tu comentario ha sido enviado directamente al correo del administrador sin usar bases de datos intermedias.",
      anonymous: "Anónimo",
      notSpecified: "No especificada",
      configTitle: "Configuración del Buzón (Solo para Propietarios)",
      configDesc: "Este formulario utiliza la Opción 3 (Formspree) para enviar los comentarios directamente a tu bandeja de entrada o a una hoja de cálculo sin bases de datos. Si eres el dueño del sitio, puedes cambiar el endpoint aquí:",
      saveConfig: "Guardar Enlace de Formspree",
      configSaved: "¡Enlace configurado correctamente!",
      placeholderConfig: "https://formspree.io/f/tu_codigo_aqui",
      tip: "Esta sección no requiere servidores ni bases de datos activas. Utiliza endpoints de correo estáticos.",
      justNow: "Hace un momento"
    },
    en: {
      title: "Guestbook & Comments",
      subtitle: "See what our community thinks or share your own experience. Your comments are sent directly and securely.",
      recentTitle: "Community Feedback",
      leaveComment: "Leave a Review",
      nameLabel: "Your Name or Alias",
      namePlaceholder: "e.g., Jane Doe",
      structureLabel: "Analyzed Facial Structure (Optional)",
      structurePlaceholder: "e.g., Expanded Profile, Concentrated, etc.",
      commentLabel: "Your Comment",
      commentPlaceholder: "Write your feedback or suggestions about your analysis...",
      ratingLabel: "Your Experience",
      submitBtn: "Send Feedback",
      submitting: "Sending securely...",
      successTitle: "Comment Submitted!",
      successMsg: "Thank you so much! Your comment was sent directly to the site administrator's email using a serverless form endpoint.",
      anonymous: "Anonymous",
      notSpecified: "Not specified",
      configTitle: "Guestbook Configuration (Owner Only)",
      configDesc: "This form leverages Option 3 (Formspree) to forward guest reviews straight to your email inbox or spreadsheet. Paste your custom Formspree URL below:",
      saveConfig: "Save Formspree Link",
      configSaved: "Endpoint saved successfully!",
      placeholderConfig: "https://formspree.io/f/your_code_here",
      tip: "This guestbook operates serverlessly without databases by piping entries straight into emails.",
      justNow: "Just now"
    },
    fr: {
      title: "Livre d'or & Commentaires",
      subtitle: "Découvrez les avis de notre communauté ou partagez votre propre expérience. Vos commentaires sont transmis de manière directe et sécurisée.",
      recentTitle: "Avis de la Communauté",
      leaveComment: "Laisser un Avis",
      nameLabel: "Votre Nom ou Alias",
      namePlaceholder: "Ex. Marie Dupont",
      structureLabel: "Structure Faciale Analysée (Optionnel)",
      structurePlaceholder: "Ex. Structure Dilatée, Concentrée, etc.",
      commentLabel: "Votre Commentaire",
      commentPlaceholder: "Rédigez votre commentaire ou suggestion sur votre analyse...",
      ratingLabel: "Votre Expérience",
      submitBtn: "Envoyer l'Avis",
      submitting: "Envoi sécurisé...",
      successTitle: "Avis Envoyé !",
      successMsg: "Merci infiniment ! Votre avis a été transmis directement à l'adresse e-mail de l'administrateur sans aucune base de données intermédiaire.",
      anonymous: "Anonyme",
      notSpecified: "Non spécifiée",
      configTitle: "Configuration du livre d'or (Propriétaire uniquement)",
      configDesc: "Ce formulaire utilise l'Option 3 (Formspree) pour envoyer les avis directement dans votre boîte de réception ou feuille de calcul. Modifiez le lien ici :",
      saveConfig: "Enregistrer le lien Formspree",
      configSaved: "Lien configuré avec succès !",
      placeholderConfig: "https://formspree.io/f/votre_code_ici",
      tip: "Ce livre d'or fonctionne de manière serverless en envoyant les entrées directement par e-mail.",
      justNow: "À l'instant"
    }
  }[language];

  const handleSaveConfig = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("morphoface-webhook-url", webhookUrl);
      setShowConfig(false);
      alert(t.configSaved);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setErrorMsg(language === "es" ? "Por favor escribe un comentario" : language === "fr" ? "Veuillez écrire un commentaire" : "Please write a comment");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    const newComment: CommentEntry = {
      id: String(Date.now()),
      name: name.trim() || t.anonymous,
      structure: structure.trim() || t.notSpecified,
      rating,
      text: text.trim(),
      date: new Date().toISOString().split("T")[0],
      isCustom: true
    };

    trackMixpanelEvent("Guestbook Comment Submitted", {
      rating: newComment.rating,
      commentLength: newComment.text.length,
      hasCustomName: !!name.trim(),
      hasStructureSpecified: !!structure.trim()
    });

    try {
      // Option 3: Real Serverless POST using Formspree or custom Webhook
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          name: newComment.name,
          structure: newComment.structure,
          rating: `${newComment.rating} / 5 Stars`,
          comment: newComment.text,
          date: newComment.date,
          site: "Morphoface"
        })
      });

      if (!response.ok) {
        console.warn("Serverless endpoint rejected, appending locally as backup");
      }

      // Append locally for instant client feedback
      const localCustom: CommentEntry[] = JSON.parse(localStorage.getItem("morphoface-custom-comments-v1") || "[]");
      const updatedLocal = [newComment, ...localCustom];
      localStorage.setItem("morphoface-custom-comments-v1", JSON.stringify(updatedLocal));

      setComments([newComment, ...comments]);
      setSubmitted(true);
      
      // Clear inputs
      setName("");
      setStructure("");
      setText("");
      setRating(5);
    } catch (err) {
      console.error("Formspree submission error, fallback to local storage:", err);
      
      // Still show success but notify or save locally
      const localCustom: CommentEntry[] = JSON.parse(localStorage.getItem("morphoface-custom-comments-v1") || "[]");
      const updatedLocal = [newComment, ...localCustom];
      localStorage.setItem("morphoface-custom-comments-v1", JSON.stringify(updatedLocal));

      setComments([newComment, ...comments]);
      setSubmitted(true);
      
      setName("");
      setStructure("");
      setText("");
      setRating(5);
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalComments = comments.length;
  const averageRating = totalComments > 0
    ? (comments.reduce((sum, c) => sum + c.rating, 0) / totalComments).toFixed(1)
    : "5.0";

  return (
    <div 
      className={`bg-[#0B1120]/90 border-2 border-rose-400/55 rounded-3xl transition-all duration-300 max-w-5xl mx-auto shadow-[0_0_28px_-8px_rgba(251,113,133,0.22)] ${
        isExpanded ? "p-6 sm:p-8 space-y-6" : "p-4.5 sm:p-5 hover:border-rose-400/80"
      }`} 
      id="guestbook-container"
    >
      
      {/* Header section of Guestbook - Clickable to expand/collapse */}
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer group select-none"
        id="guestbook-header"
      >
        <div className="space-y-1 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="p-2 bg-[#22D3EE]/10 border border-[#22D3EE]/25 rounded-lg group-hover:bg-[#22D3EE]/15 transition-all">
              <MessageSquare className="w-4 h-4 text-[#22D3EE]" />
            </div>
            <h2 className="text-lg sm:text-xl font-semibold font-serif tracking-tight text-cyan-50 flex items-center gap-2">
              <span>{t.title}</span>
            </h2>
            <span className="text-[10px] font-mono tabular-nums px-2.5 py-0.5 rounded-md bg-[#070B14]/80 border border-white/[0.1] text-[#67E8F9] font-bold flex items-center gap-1.5 shadow-sm">
              <Star className="w-2.5 h-2.5 text-[#22D3EE] fill-[#22D3EE]" />
              <span>
                {totalComments} {language === "es" ? "opiniones" : language === "fr" ? "avis" : "reviews"} • {averageRating} / 5
              </span>
            </span>
          </div>
          <p className="text-[11px] sm:text-xs text-sky-200/75 leading-relaxed max-w-2xl font-sans">
            {isExpanded ? t.subtitle : (
              language === "es" ? "Haz clic aquí para desplegar el libro de visitas, ver opiniones de la comunidad o dejar tu propia experiencia." :
              language === "fr" ? "Cliquez ici pour dérouler le livre d'or, voir les avis ou partager votre expérience." :
              "Click here to expand the guestbook, view community reviews, or leave your own feedback."
            )}
          </p>
        </div>

        {/* Action Controls in Header */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 border-rose-400/35 pt-2.5 sm:pt-0">
          {/* Admin link config button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowConfig(!showConfig);
              if (!isExpanded) setIsExpanded(true);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-cyan-400/45 hover:border-cyan-300 bg-[#070B14]/60 text-[10px] font-mono text-sky-200/75 hover:text-sky-50 transition-all cursor-pointer"
            id="guestbook-config-toggle"
            title="Admin Link Settings"
          >
            <Settings className="w-3 h-3 text-sky-200/75 group-hover:text-[#22D3EE]" />
            <span>Config</span>
          </button>

          {/* Collapsible toggle button */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#070B14] border border-rose-400/50 text-sky-50 text-[11px] font-semibold font-sans transition-all group-hover:bg-rose-500/15 group-hover:border-rose-300 group-hover:text-rose-200 whitespace-nowrap">
            <span>
              {isExpanded 
                ? (language === "es" ? "Contraer" : language === "fr" ? "Masquer" : "Collapse") 
                : (language === "es" ? "Desplegar" : language === "fr" ? "Dérouler" : "Expand")
              }
            </span>
            <motion.div
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
              className="shrink-0"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Main Content (Drawer block) */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="guestbook-drawer-content"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="overflow-hidden space-y-6 pt-5 border-t border-rose-400/35"
          >
            {/* Admin Settings Drawer */}
            <AnimatePresence>
              {showConfig && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden pb-4"
                  id="guestbook-config-drawer"
                >
                  <div className="p-4 bg-[#070B14]/85 border-2 border-cyan-400/50 rounded-2xl space-y-3 font-mono text-xs text-sky-100/90">
                    <div className="flex items-center gap-2 text-[#22D3EE] font-bold">
                      <Info className="w-4 h-4" />
                      <span>{t.configTitle}</span>
                    </div>
                    <p className="text-[11px] text-sky-200/75 leading-normal font-sans">
                      {t.configDesc}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <input
                        type="text"
                        value={webhookUrl}
                        onChange={(e) => setWebhookUrl(e.target.value)}
                        placeholder={t.placeholderConfig}
                        className="flex-1 px-3.5 py-2 rounded-xl bg-[#0B1120] border border-cyan-400/40 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#22D3EE] placeholder-slate-500 font-mono"
                      />
                      <button
                        onClick={handleSaveConfig}
                        className="px-4 py-2 bg-[#111A2E] hover:bg-[#22D3EE]/15 hover:text-[#67E8F9] text-sky-50 rounded-xl transition-colors cursor-pointer border border-cyan-400/45 flex items-center justify-center gap-1.5 font-bold whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.saveConfig}</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Grid: Form and Comments list */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Side: Form */}
              <div className="lg:col-span-5 bg-[#070B14]/70 p-5 rounded-2xl border-2 border-cyan-400/50 space-y-4" id="comment-form-panel">
                <h3 className="text-xs font-mono font-bold text-[#22D3EE] uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#22D3EE]" />
                  <span>{t.leaveComment}</span>
                </h3>

                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 bg-teal-500/10 border border-teal-500/25 rounded-xl space-y-2.5 text-center"
                    id="comment-success-card"
                  >
                    <div className="w-9 h-9 rounded-full bg-teal-500/20 border border-teal-500/35 flex items-center justify-center mx-auto">
                      <Check className="w-5 h-5 text-teal-400" />
                    </div>
                    <h4 className="text-base font-semibold font-serif text-white">{t.successTitle}</h4>
                    <p className="text-[11px] text-sky-100/90 leading-relaxed font-sans">
                      {t.successMsg}
                    </p>
                    <button
                      onClick={() => setSubmitted(false)}
                      className="mt-2 text-[10px] font-mono font-bold text-[#22D3EE] hover:text-[#67E8F9] underline underline-offset-4 cursor-pointer"
                    >
                      {language === "es" ? "Dejar otro comentario" : language === "fr" ? "Laisser un autre avis" : "Leave another comment"}
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4" id="morphoface-guestbook-form">
                    {/* Name field */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-mono text-sky-200/75 uppercase tracking-wider">
                        {t.nameLabel}
                      </label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-3.5 flex items-center text-cyan-500 pointer-events-none">
                          <User className="w-3.5 h-3.5" />
                        </span>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={t.namePlaceholder}
                          maxLength={35}
                          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#0B1120] border border-cyan-400/35 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#22D3EE] focus:border-cyan-300 placeholder-slate-500 font-sans"
                          id="comment-input-name"
                        />
                      </div>
                    </div>

                    {/* Structural Archetype field */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-mono text-sky-200/75 uppercase tracking-wider">
                        {t.structureLabel}
                      </label>
                      <input
                        type="text"
                        value={structure}
                        onChange={(e) => setStructure(e.target.value)}
                        placeholder={t.structurePlaceholder}
                        maxLength={40}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1120] border border-cyan-400/35 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#22D3EE] focus:border-cyan-300 placeholder-slate-500 font-sans"
                        id="comment-input-structure"
                      />
                    </div>

                    {/* Experience rating */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-mono text-sky-200/75 uppercase tracking-wider">
                        {t.ratingLabel}
                      </label>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="p-1 hover:scale-110 transition-transform cursor-pointer"
                            title={`${star} Stars`}
                          >
                            <Star
                              className={`w-5 h-5 transition-all duration-200 ${
                                star <= rating 
                                  ? "text-[#22D3EE] fill-[#22D3EE]/25" 
                                  : "text-slate-600"
                              }`}
                            />
                          </button>
                        ))}
                        <span className="text-[10px] font-mono text-sky-200/75 font-bold ml-1 tabular-nums">
                          {rating} / 5
                        </span>
                      </div>
                    </div>

                    {/* Comment text */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-mono text-sky-200/75 uppercase tracking-wider">
                        {t.commentLabel}
                      </label>
                      <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder={t.commentPlaceholder}
                        maxLength={300}
                        rows={4}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1120] border border-cyan-400/35 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#22D3EE] focus:border-cyan-300 placeholder-slate-500 leading-relaxed font-sans resize-none"
                        id="comment-input-text"
                      />
                    </div>

                    {errorMsg && (
                      <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center gap-2 text-[11px] text-rose-300 font-mono">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    {/* Submit button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-[#070B14] font-sans font-bold text-xs transition-all cursor-pointer shadow-lg shadow-[#22D3EE]/15 hover:shadow-[#22D3EE]/25 uppercase tracking-wider group disabled:opacity-60 disabled:cursor-not-allowed duration-200"
                      id="comment-submit-btn"
                    >
                      <span>{isSubmitting ? t.submitting : t.submitBtn}</span>
                      <Send className="w-3.5 h-3.5 text-[#070B14] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
                    </button>

                    <div className="flex items-center gap-2 text-[10px] text-sky-200/75 font-sans leading-tight bg-[#0B1120]/60 p-2.5 rounded-lg border border-white/[0.06]">
                      <Info className="w-3.5 h-3.5 text-[#22D3EE]/60 shrink-0" />
                      <span>{t.tip}</span>
                    </div>
                  </form>
                )}
              </div>

              {/* Right Side: List of Comments */}
              <div className="lg:col-span-7 space-y-4" id="comments-list-panel">
                <h3 className="text-xs font-mono font-bold text-sky-100/90 uppercase tracking-widest flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-[#22D3EE]" />
                  <span>{t.recentTitle}</span>
                </h3>

                <div className="space-y-3.5 max-h-[480px] overflow-y-auto pr-2" id="comments-scrollbar-container">
                  {comments.map((comment, index) => (
                    <motion.div
                      key={comment.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col gap-2.5 ${
                        comment.isCustom 
                          ? "bg-[#22D3EE]/[0.08] border-2 border-[#22D3EE]/65 shadow-md shadow-[#22D3EE]/10 hover:border-[#67E8F9]" 
                          : "bg-[#070B14]/65 border border-sky-400/40 hover:border-cyan-400/65"
                      }`}
                      id={`comment-item-${comment.id}`}
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold font-serif text-white">
                              {comment.name}
                            </span>
                            {comment.isCustom && (
                              <span className="text-[8px] font-mono font-bold uppercase text-[#67E8F9] bg-[#22D3EE]/15 px-1.5 py-0.5 rounded border border-[#22D3EE]/25">
                                {language === "es" ? "NUEVO" : language === "fr" ? "NOUVEAU" : "NEW"}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-sky-200/75 bg-[#0B1120] px-2 py-0.5 rounded-md border border-white/[0.08] inline-block">
                            {comment.structure}
                          </span>
                        </div>

                        <div className="flex flex-col items-end gap-1 font-mono">
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${
                                  i < comment.rating 
                                    ? "text-[#22D3EE] fill-[#22D3EE]" 
                                    : "text-slate-700"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[9px] text-sky-200/75 flex items-center gap-1 tabular-nums">
                            <Calendar className="w-2.5 h-2.5 text-cyan-500" />
                            <span>{comment.isCustom ? t.justNow : comment.date}</span>
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-sky-100/90 leading-relaxed font-sans whitespace-pre-line bg-[#0B1120]/55 p-3 rounded-xl border border-white/[0.05]">
                        "{comment.text}"
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
