import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Shield, Upload, Search, FileText, Trash2, Download, Eye,
  ChevronDown, ChevronUp, Loader2, CheckCircle2, XCircle,
  BarChart3, Cpu, Database, MessageSquare, Sparkles, FileUp,
  Clock, Layers, Activity, AlertCircle
} from 'lucide-react'
import { cn } from './lib/utils'
import * as api from './lib/api'

// ─── Fade-in animation wrapper ──────────────────────────────────────
const FadeIn = ({ children, delay = 0, className }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay, ease: 'easeOut' }}
    className={className}
  >
    {children}
  </motion.div>
)

// ─── Navigation ─────────────────────────────────────────────────────
const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'query', label: 'Get Recommendations', icon: Search },
  { id: 'status', label: 'System Status', icon: Activity },
]

function Navbar({ activeTab, setActiveTab }) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-600 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-brand-900 leading-none">InsureRAG</h1>
              <p className="text-[11px] text-gray-400 font-medium tracking-wide">DUAL-MODEL INSURANCE ADVISOR</p>
            </div>
          </div>
          <nav className="flex gap-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  activeTab === tab.id
                    ? "bg-brand-50 text-brand-700"
                    : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </header>
  )
}

// ─── Stats Card ─────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color, delay }) {
  return (
    <FadeIn delay={delay}>
      <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow duration-300">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 font-medium">{label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          </div>
          <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center", color)}>
            <Icon className="w-5 h-5 text-white" />
          </div>
        </div>
      </div>
    </FadeIn>
  )
}

// ─── Dashboard Tab ──────────────────────────────────────────────────
function DashboardTab({ stats, documents, loadData }) {
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!title || !file) return
    setUploading(true)
    try {
      await api.uploadKnowledgeBase(title, file)
      setTitle('')
      setFile(null)
      loadData()
    } catch (err) {
      alert('Upload failed: ' + err.message)
    }
    setUploading(false)
  }

  const handleDelete = async (docId) => {
    if (!confirm('Delete this document and all its chunks?')) return
    await api.deleteDocument(docId)
    loadData()
  }

  const handleClearAll = async () => {
    if (!confirm('This will delete ALL documents, chunks, and queries. Are you sure?')) return
    await api.clearDatabase()
    loadData()
  }

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FileText} label="Knowledge Base Docs" value={stats.total_documents || 0} color="bg-brand-600" delay={0} />
        <StatCard icon={Layers} label="Policy Chunks" value={stats.total_chunks || 0} color="bg-emerald-500" delay={0.05} />
        <StatCard icon={MessageSquare} label="Total Queries" value={stats.total_queries || 0} color="bg-orange-500" delay={0.1} />
        <StatCard icon={CheckCircle2} label="Processed" value={stats.processed_documents || 0} color="bg-brand-400" delay={0.15} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Card */}
        <FadeIn delay={0.1}>
          <div className="bg-white rounded-xl border border-gray-200 p-6 lg:col-span-1">
            <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2 mb-4">
              <Upload className="w-4 h-4 text-brand-600" />
              Upload to Knowledge Base
            </h3>
            <p className="text-xs text-gray-400 mb-4">
              Upload insurance policy PDFs. These form the knowledge base for recommendations.
            </p>
            <form onSubmit={handleUpload} className="space-y-3">
              <input
                type="text"
                placeholder="Document title (e.g. Health Policies 2024)"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
                required
              />
              <input
                type="file"
                accept=".pdf"
                onChange={e => setFile(e.target.files[0])}
                className="w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer"
                required
              />
              <button
                type="submit"
                disabled={uploading}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
              >
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {uploading ? 'Processing...' : 'Upload & Process'}
              </button>
            </form>
          </div>
        </FadeIn>

        {/* Documents List */}
        <FadeIn delay={0.15} className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                <Database className="w-4 h-4 text-brand-600" />
                Knowledge Base Documents
              </h3>
              {documents.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="text-xs text-red-500 hover:text-red-700 font-medium flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3 h-3" /> Clear All
                </button>
              )}
            </div>
            {documents.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No documents uploaded yet.</p>
                <p className="text-xs mt-1">Upload insurance policy PDFs to get started.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {documents.map(doc => (
                  <div key={doc.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-brand-200 hover:bg-brand-50/30 transition-all group">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-brand-50 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-4 h-4 text-brand-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{doc.title}</p>
                        <p className="text-xs text-gray-400 flex items-center gap-2">
                          <span>{doc.original_filename}</span>
                          <span>·</span>
                          <span>{doc.total_chunks} chunks</span>
                          {doc.processed ? (
                            <span className="text-emerald-500 flex items-center gap-0.5"><CheckCircle2 className="w-3 h-3" /> Ready</span>
                          ) : (
                            <span className="text-orange-500 flex items-center gap-0.5"><Clock className="w-3 h-3" /> Processing</span>
                          )}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all p-1.5 rounded-md hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </FadeIn>
      </div>
    </div>
  )
}

// ─── Query Tab ──────────────────────────────────────────────────────
function QueryTab() {
  const [userFile, setUserFile] = useState(null)
  const [summarizing, setSummarizing] = useState(false)
  const [summaryText, setSummaryText] = useState('')
  const [query, setQuery] = useState('')
  const [queryLoading, setQueryLoading] = useState(false)
  const [debateStep, setDebateStep] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [expandedRound, setExpandedRound] = useState(null)

  const handleSummarize = async () => {
    if (!userFile) return
    setSummarizing(true)
    setSummaryText('')
    try {
      const data = await api.summarizeUserDoc(userFile)
      if (data.success) {
        setSummaryText(data.summary)
        setQuery(`[Auto-extracted from ${data.filename}]\n${data.summary}\n\n---\nAdditional context: `)
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError(err.message)
    }
    setSummarizing(false)
  }

  const debateSteps = [
    'Round 1 · Model A is analyzing policies...',
    'Round 2 · Model B is critiquing recommendations...',
    'Round 3 · Model A is refining based on critique...',
    'Generating final consensus...',
  ]

  const handleQuery = async (e) => {
    e.preventDefault()
    if (!query.trim()) return
    setQueryLoading(true)
    setResult(null)
    setError('')
    setExpandedRound(null)

    let stepIdx = 0
    setDebateStep(debateSteps[0])
    const interval = setInterval(() => {
      stepIdx++
      if (stepIdx < debateSteps.length) setDebateStep(debateSteps[stepIdx])
    }, 8000)

    try {
      const data = await api.submitQuery(query)
      clearInterval(interval)
      if (data.success) {
        setResult(data)
      } else {
        setError(data.error)
      }
    } catch (err) {
      clearInterval(interval)
      setError(err.message)
    }
    setQueryLoading(false)
    setDebateStep('')
  }

  const roundStyles = {
    'Proposer': { 
      border: 'border-l-brand-500', bg: 'bg-brand-50/50', 
      badge: 'bg-brand-100 text-brand-700', icon: '🔵' 
    },
    'Critic': { 
      border: 'border-l-orange-500', bg: 'bg-orange-50/50', 
      badge: 'bg-orange-100 text-orange-700', icon: '🟠' 
    },
    'Refined Proposal': { 
      border: 'border-l-emerald-500', bg: 'bg-emerald-50/50', 
      badge: 'bg-emerald-100 text-emerald-700', icon: '🟢' 
    },
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Left — Input Panel */}
      <FadeIn className="lg:col-span-2 space-y-5">
        {/* User Document Upload */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2 mb-1">
            <FileUp className="w-4 h-4 text-emerald-600" />
            Your Document
          </h3>
          <p className="text-xs text-gray-400 mb-4">
            Upload your medical report, vehicle RC, or health checkup. We'll extract key info.
          </p>
          <div className="space-y-3">
            <input
              type="file"
              accept=".pdf"
              onChange={e => setUserFile(e.target.files[0])}
              className="w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
            />
            <button
              onClick={handleSummarize}
              disabled={!userFile || summarizing}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-40"
            >
              {summarizing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {summarizing ? 'Extracting...' : 'Extract & Summarize'}
            </button>
          </div>
          {summaryText && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-3 p-3 bg-emerald-50 rounded-lg border border-emerald-100"
            >
              <p className="text-xs font-medium text-emerald-700 mb-1">Extracted Summary:</p>
              <p className="text-xs text-gray-600 whitespace-pre-wrap max-h-40 overflow-y-auto">{summaryText}</p>
            </motion.div>
          )}
        </div>

        {/* Query Input */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2 mb-1">
            <Search className="w-4 h-4 text-brand-600" />
            Your Query
          </h3>
          <p className="text-xs text-gray-400 mb-4">
            Describe your needs — age, conditions, budget, coverage type.
          </p>
          <form onSubmit={handleQuery} className="space-y-3">
            <textarea
              value={query}
              onChange={e => setQuery(e.target.value)}
              rows={6}
              placeholder="e.g. I am 35 years old with diabetes, looking for health insurance under ₹50,000 per year with hospitalization coverage..."
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none resize-none transition-all"
              required
            />
            <button
              type="submit"
              disabled={queryLoading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {queryLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />}
              {queryLoading ? debateStep : 'Run Dual-Model Debate'}
            </button>
          </form>
        </div>
      </FadeIn>

      {/* Right — Results */}
      <div className="lg:col-span-3">
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3"
            >
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-800">Error</p>
                <p className="text-sm text-red-600 mt-1">{error}</p>
              </div>
            </motion.div>
          )}

          {queryLoading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white rounded-xl border border-gray-200 p-12 text-center"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-50 mb-4">
                <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
              </div>
              <p className="text-base font-semibold text-gray-900">Dual-Model Debate in Progress</p>
              <p className="text-sm text-gray-500 mt-2">{debateStep}</p>
              <div className="mt-6 flex justify-center gap-2">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 rounded-full bg-brand-400"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {result && !queryLoading && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-4"
            >
              {/* Final Consensus */}
              <div className="bg-white rounded-xl border border-emerald-200 p-6">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-base font-semibold text-gray-900">Final Consensus</h3>
                  <span className="ml-auto text-xs text-gray-400">
                    {result.total_rounds} rounds · {result.processing_time}s · {result.chunks_used} chunks
                  </span>
                </div>
                <div className="debate-content prose prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed">{result.response}</pre>
                </div>
              </div>

              {/* Debate Rounds */}
              {result.debate_rounds && result.debate_rounds.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-brand-600" />
                    Debate Rounds
                  </h3>
                  <div className="space-y-2">
                    {result.debate_rounds.map((round, idx) => {
                      const style = roundStyles[round.role] || roundStyles['Proposer']
                      const isExpanded = expandedRound === idx
                      return (
                        <div
                          key={idx}
                          className={cn(
                            "rounded-lg border-l-4 transition-all",
                            style.border,
                            isExpanded ? style.bg : 'bg-white hover:bg-gray-50'
                          )}
                        >
                          <button
                            onClick={() => setExpandedRound(isExpanded ? null : idx)}
                            className="w-full flex items-center justify-between p-4 text-left"
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-lg">{style.icon}</span>
                              <div>
                                <p className="text-sm font-medium text-gray-900">
                                  Round {round.round}: {round.model}
                                </p>
                                <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider", style.badge)}>
                                  {round.role}
                                </span>
                              </div>
                            </div>
                            {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                          </button>
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="overflow-hidden"
                              >
                                <div className="px-4 pb-4 debate-content">
                                  <pre className="whitespace-pre-wrap text-sm text-gray-600 leading-relaxed">{round.content}</pre>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {!result && !queryLoading && !error && (
            <FadeIn key="empty">
              <div className="bg-white rounded-xl border border-gray-200 p-16 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-50 mb-4">
                  <Search className="w-7 h-7 text-gray-300" />
                </div>
                <p className="text-sm font-medium text-gray-400">Your recommendations will appear here</p>
                <p className="text-xs text-gray-300 mt-1">Upload a document or type a query to get started</p>
              </div>
            </FadeIn>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// ─── Status Tab ─────────────────────────────────────────────────────
function StatusTab() {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.fetchSystemStatus().then(data => {
      setStatus(data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-6 h-6 text-brand-600 animate-spin" />
    </div>
  )

  if (!status) return <p className="text-center text-gray-400 py-20">Could not load system status.</p>

  const checks = [
    { label: 'Groq API', ok: status.groq_status, detail: status.groq_status ? 'Connected' : 'Unreachable' },
    { label: 'Embeddings', ok: status.embedding_status, detail: status.embedding_status ? 'Ready (all-MiniLM-L6-v2)' : 'Not loaded' },
  ]

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <FadeIn>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-brand-600" />
            System Health
          </h3>
          <div className="space-y-3">
            {checks.map((c, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <span className="text-sm font-medium text-gray-700">{c.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">{c.detail}</span>
                  {c.ok ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-400" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.1}>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-brand-600" />
            Configuration
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Model A (RAG)', value: status.model_a },
              { label: 'Model B (Extraction)', value: status.model_b },
              { label: 'Documents', value: status.total_documents },
              { label: 'Chunks', value: status.total_chunks },
              { label: 'Queries', value: status.total_queries },
              { label: 'Processed', value: status.processed_documents },
            ].map((item, i) => (
              <div key={i} className="p-3 rounded-lg bg-gray-50">
                <p className="text-xs text-gray-400 font-medium">{item.label}</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5 truncate">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </FadeIn>
    </div>
  )
}

// ─── Main App ───────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [stats, setStats] = useState({})
  const [documents, setDocuments] = useState([])

  const loadData = useCallback(async () => {
    try {
      const [s, d] = await Promise.all([api.fetchStats(), api.fetchDocuments()])
      setStats(s)
      setDocuments(d.documents || [])
    } catch (err) {
      console.error('Failed to load data:', err)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <DashboardTab stats={stats} documents={documents} loadData={loadData} />
            </motion.div>
          )}
          {activeTab === 'query' && (
            <motion.div key="query" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <QueryTab />
            </motion.div>
          )}
          {activeTab === 'status' && (
            <motion.div key="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <StatusTab />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 mt-16">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <p className="text-xs text-gray-400">© 2026 InsureRAG · Dual-Model Insurance Advisory System</p>
          <p className="text-xs text-gray-300">Powered by Groq LLMs</p>
        </div>
      </footer>
    </div>
  )
}
