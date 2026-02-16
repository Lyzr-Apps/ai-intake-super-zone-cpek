'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { KnowledgeBaseUpload } from '@/components/KnowledgeBaseUpload'
import { cn, generateUUID } from '@/lib/utils'
import { RiDashboardLine, RiFileListLine, RiBookOpenLine, RiStethoscopeLine, RiPhoneLine, RiPhoneFill, RiStopCircleLine, RiMicLine, RiMicOffLine, RiSearchLine, RiTimeLine, RiCheckboxCircleLine, RiAlertLine, RiUserLine, RiFilterLine, RiDownloadLine, RiLoader4Line, RiPulseLine, RiHeartPulseLine, RiMedicineBottleLine, RiShieldCheckLine, RiFileTextLine, RiArrowRightSLine, RiInformationLine, RiVoiceprintLine } from 'react-icons/ri'

// ── Constants ──
const AGENT_ID = '6993427565a6fa76cd6171d6'
const RAG_ID = '69934260869797813b0971b0'

// ── Types ──
interface SymptomDetail {
  symptom: string
  duration: string
  severity: string
  onset: string
}

interface IntakeRecord {
  id: string
  patient_name: string
  date_of_birth: string
  contact_number: string
  insurance_info: string
  chief_complaint: string
  symptom_details: SymptomDetail[]
  associated_symptoms: string
  current_medications: string
  allergies: string
  medical_history: string
  clinical_flags: string
  summary: string
  status: 'completed' | 'in-progress' | 'flagged'
  created_at: string
  call_duration: string
}

interface TranscriptEntry {
  role: string
  text: string
}

// ── Mock Data ──
const MOCK_RECORDS: IntakeRecord[] = [
  {
    id: 'rec-001',
    patient_name: 'Sarah Mitchell',
    date_of_birth: '1985-03-14',
    contact_number: '(555) 234-5678',
    insurance_info: 'Blue Cross PPO - ID: BCX9281745',
    chief_complaint: 'Persistent headaches and dizziness for the past two weeks',
    symptom_details: [
      { symptom: 'Headache', duration: '2 weeks', severity: 'Moderate (6/10)', onset: 'Gradual' },
      { symptom: 'Dizziness', duration: '10 days', severity: 'Mild (3/10)', onset: 'Intermittent' }
    ],
    associated_symptoms: 'Occasional nausea, light sensitivity, neck stiffness',
    current_medications: 'Lisinopril 10mg daily, Ibuprofen as needed',
    allergies: 'Penicillin, Sulfa drugs',
    medical_history: 'Hypertension (diagnosed 2019), Migraine history',
    clinical_flags: 'New onset dizziness with existing hypertension - requires BP monitoring',
    summary: 'Patient presents with 2-week history of headaches with associated dizziness. History of hypertension and migraines. The combination of new dizziness with existing hypertension warrants further evaluation including blood pressure assessment and possible neurological workup.',
    status: 'flagged',
    created_at: '2026-02-16T09:15:00Z',
    call_duration: '7:42'
  },
  {
    id: 'rec-002',
    patient_name: 'James Thompson',
    date_of_birth: '1972-09-22',
    contact_number: '(555) 876-4321',
    insurance_info: 'Aetna HMO - ID: AET5523890',
    chief_complaint: 'Lower back pain after lifting heavy objects',
    symptom_details: [
      { symptom: 'Lower back pain', duration: '3 days', severity: 'Severe (8/10)', onset: 'Sudden' },
      { symptom: 'Limited range of motion', duration: '3 days', severity: 'Moderate (5/10)', onset: 'Sudden' }
    ],
    associated_symptoms: 'Muscle spasms, difficulty bending forward',
    current_medications: 'None',
    allergies: 'No known allergies',
    medical_history: 'Previous lumbar strain (2022), otherwise healthy',
    clinical_flags: 'No red flag symptoms. No radiating pain or numbness.',
    summary: 'Patient reports acute lower back pain onset 3 days ago while lifting. Severity 8/10 with muscle spasms. No neurological symptoms. History of previous lumbar strain. Recommend conservative management with follow-up if no improvement in 7 days.',
    status: 'completed',
    created_at: '2026-02-16T10:30:00Z',
    call_duration: '5:18'
  },
  {
    id: 'rec-003',
    patient_name: 'Emily Rodriguez',
    date_of_birth: '1990-07-08',
    contact_number: '(555) 345-9012',
    insurance_info: 'UnitedHealth Choice Plus - ID: UHC7734521',
    chief_complaint: 'Sore throat and fever for 3 days',
    symptom_details: [
      { symptom: 'Sore throat', duration: '3 days', severity: 'Moderate (5/10)', onset: 'Gradual' },
      { symptom: 'Fever', duration: '2 days', severity: 'Mild (101.2F)', onset: 'Gradual' }
    ],
    associated_symptoms: 'Mild cough, fatigue, swollen lymph nodes',
    current_medications: 'Oral contraceptive, Vitamin D supplement',
    allergies: 'Codeine',
    medical_history: 'No significant medical history',
    clinical_flags: 'None - typical viral presentation',
    summary: 'Patient presents with 3-day sore throat and low-grade fever (101.2F). Swollen lymph nodes noted. No significant medical history. Likely viral pharyngitis. Recommend symptomatic treatment and follow-up if fever persists beyond 5 days or symptoms worsen.',
    status: 'completed',
    created_at: '2026-02-16T11:05:00Z',
    call_duration: '4:55'
  },
  {
    id: 'rec-004',
    patient_name: 'Robert Chen',
    date_of_birth: '1968-11-30',
    contact_number: '(555) 678-1234',
    insurance_info: 'Kaiser Permanente - ID: KP4418362',
    chief_complaint: 'Chest tightness and shortness of breath during exercise',
    symptom_details: [
      { symptom: 'Chest tightness', duration: '1 week', severity: 'Moderate (5/10)', onset: 'During exercise' },
      { symptom: 'Shortness of breath', duration: '1 week', severity: 'Moderate (6/10)', onset: 'Exertional' }
    ],
    associated_symptoms: 'Mild wheezing, occasional cough',
    current_medications: 'Atorvastatin 20mg, Metformin 500mg BID',
    allergies: 'No known allergies',
    medical_history: 'Type 2 Diabetes (2015), Hyperlipidemia, Family history of cardiac disease',
    clinical_flags: 'URGENT: Exertional chest tightness with cardiac risk factors - requires urgent cardiac evaluation',
    summary: 'Patient with significant cardiac risk factors (diabetes, hyperlipidemia, family history) presenting with exertional chest tightness and dyspnea for 1 week. This requires urgent evaluation including ECG, cardiac biomarkers, and possible stress testing. Priority scheduling recommended.',
    status: 'flagged',
    created_at: '2026-02-15T14:20:00Z',
    call_duration: '8:15'
  }
]

// ── Helpers ──
function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function formatDate(dateStr: string): string {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return dateStr
  }
}

function formatTime(dateStr: string): string {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr)
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
  } catch {
    return dateStr
  }
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'completed': return 'bg-emerald-100 text-emerald-800 border-emerald-200'
    case 'flagged': return 'bg-amber-100 text-amber-800 border-amber-200'
    case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-200'
    default: return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'completed': return <RiCheckboxCircleLine className="h-3.5 w-3.5" />
    case 'flagged': return <RiAlertLine className="h-3.5 w-3.5" />
    case 'in-progress': return <RiTimeLine className="h-3.5 w-3.5" />
    default: return null
  }
}

// ── Glass Card Component ──
function GlassCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md rounded-[0.875rem]', className)}>
      {children}
    </div>
  )
}

// ── Stat Card ──
function StatCard({ icon, label, value, sublabel, accent }: { icon: React.ReactNode; label: string; value: string | number; sublabel?: string; accent?: boolean }) {
  return (
    <GlassCard className={cn('p-5 flex items-start gap-4 transition-all duration-300 hover:shadow-lg', accent && 'ring-1 ring-primary/20')}>
      <div className={cn('p-2.5 rounded-xl', accent ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground')}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-muted-foreground tracking-wide uppercase">{label}</p>
        <p className="text-2xl font-semibold text-foreground mt-0.5" style={{ letterSpacing: '-0.01em' }}>{value}</p>
        {sublabel && <p className="text-xs text-muted-foreground mt-0.5">{sublabel}</p>}
      </div>
    </GlassCard>
  )
}

// ── Call Timer ──
function CallTimer({ active }: { active: boolean }) {
  const [seconds, setSeconds] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (active) {
      setSeconds(0)
      intervalRef.current = setInterval(() => setSeconds(s => s + 1), 1000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [active])

  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return (
    <span className="font-mono text-lg font-semibold tabular-nums">
      {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
    </span>
  )
}

// ── Audio Pulse ──
function AudioPulse({ active }: { active: boolean }) {
  if (!active) return null
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <div
          key={i}
          className="w-1 bg-primary rounded-full animate-pulse"
          style={{
            height: `${12 + (i % 3) * 6}px`,
            animationDelay: `${i * 0.15}s`,
            animationDuration: `${0.6 + (i % 2) * 0.3}s`
          }}
        />
      ))}
    </div>
  )
}

// ── Sidebar Nav ──
function SidebarNav({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <RiDashboardLine className="h-5 w-5" /> },
    { id: 'records', label: 'Intake Records', icon: <RiFileListLine className="h-5 w-5" /> },
    { id: 'knowledge', label: 'Knowledge Base', icon: <RiBookOpenLine className="h-5 w-5" /> }
  ]

  return (
    <div className="w-64 h-screen flex flex-col border-r border-border bg-[hsl(160_35%_97%)] backdrop-blur-[16px]">
      <div className="p-5 flex items-center gap-3">
        <div className="p-2 rounded-xl bg-primary text-primary-foreground">
          <RiStethoscopeLine className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-foreground" style={{ letterSpacing: '-0.01em' }}>MedIntake</h1>
          <p className="text-xs text-muted-foreground">Voice Agent Platform</p>
        </div>
      </div>
      <Separator className="mx-4" />
      <nav className="flex-1 p-3 space-y-1 mt-2">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-[0.875rem] text-sm font-medium transition-all duration-200',
              activeTab === item.id
                ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="p-4">
        <GlassCard className="p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-medium text-foreground">Agent Online</span>
          </div>
          <p className="text-xs text-muted-foreground">Patient Intake Voice Agent</p>
          <p className="text-xs text-muted-foreground mt-0.5 font-mono opacity-60">{AGENT_ID.slice(0, 12)}...</p>
        </GlassCard>
      </div>
    </div>
  )
}

// ── Record Detail Panel ──
function RecordDetailPanel({ record, onClose }: { record: IntakeRecord | null; onClose: () => void }) {
  if (!record) return null

  const sections = [
    { label: 'Chief Complaint', value: record.chief_complaint, icon: <RiAlertLine className="h-4 w-4" /> },
    { label: 'Associated Symptoms', value: record.associated_symptoms, icon: <RiPulseLine className="h-4 w-4" /> },
    { label: 'Current Medications', value: record.current_medications, icon: <RiMedicineBottleLine className="h-4 w-4" /> },
    { label: 'Allergies', value: record.allergies, icon: <RiShieldCheckLine className="h-4 w-4" /> },
    { label: 'Medical History', value: record.medical_history, icon: <RiHeartPulseLine className="h-4 w-4" /> },
    { label: 'Clinical Flags', value: record.clinical_flags, icon: <RiAlertLine className="h-4 w-4" /> }
  ]

  return (
    <Sheet open={!!record} onOpenChange={() => onClose()}>
      <SheetContent className="w-[520px] sm:max-w-[520px] overflow-y-auto bg-background">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <RiUserLine className="h-5 w-5 text-primary" />
            {record.patient_name}
          </SheetTitle>
          <SheetDescription>
            Intake recorded on {formatDate(record.created_at)} at {formatTime(record.created_at)}
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-5">
          {/* Status & Duration */}
          <div className="flex items-center gap-3">
            <Badge variant="outline" className={cn('flex items-center gap-1.5', getStatusColor(record.status))}>
              {getStatusIcon(record.status)}
              {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1.5">
              <RiTimeLine className="h-3.5 w-3.5" />
              {record.call_duration}
            </Badge>
          </div>

          {/* Demographics */}
          <GlassCard className="p-4 space-y-3">
            <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <RiUserLine className="h-4 w-4 text-primary" />
              Patient Demographics
            </h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Date of Birth</p>
                <p className="font-medium">{record.date_of_birth || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Contact</p>
                <p className="font-medium">{record.contact_number || 'Not provided'}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-muted-foreground">Insurance</p>
                <p className="font-medium">{record.insurance_info || 'Not provided'}</p>
              </div>
            </div>
          </GlassCard>

          {/* Symptom Details */}
          {Array.isArray(record.symptom_details) && record.symptom_details.length > 0 && (
            <GlassCard className="p-4 space-y-3">
              <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <RiPulseLine className="h-4 w-4 text-primary" />
                Symptom Details
              </h4>
              <div className="space-y-2">
                {record.symptom_details.map((s, idx) => (
                  <div key={idx} className="bg-muted/50 rounded-lg p-3 space-y-1.5">
                    <p className="text-sm font-medium">{s?.symptom ?? 'Unknown'}</p>
                    <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                      <span>Duration: <span className="text-foreground font-medium">{s?.duration ?? 'N/A'}</span></span>
                      <span>Severity: <span className="text-foreground font-medium">{s?.severity ?? 'N/A'}</span></span>
                      <span>Onset: <span className="text-foreground font-medium">{s?.onset ?? 'N/A'}</span></span>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Clinical Sections */}
          {sections.map((section, idx) => {
            if (!section.value) return null
            return (
              <GlassCard key={idx} className="p-4 space-y-2">
                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <span className="text-primary">{section.icon}</span>
                  {section.label}
                </h4>
                <div className="text-sm text-foreground/80">{renderMarkdown(section.value)}</div>
              </GlassCard>
            )
          })}

          {/* Summary */}
          {record.summary && (
            <GlassCard className="p-4 space-y-2 ring-1 ring-primary/10">
              <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <RiFileTextLine className="h-4 w-4 text-primary" />
                Clinical Summary
              </h4>
              <div className="text-sm text-foreground/80 leading-relaxed">{renderMarkdown(record.summary)}</div>
            </GlassCard>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1 gap-2" onClick={() => {
              if (typeof window !== 'undefined') {
                const text = `Patient: ${record.patient_name}\nDOB: ${record.date_of_birth}\nChief Complaint: ${record.chief_complaint}\nSummary: ${record.summary}`
                navigator.clipboard.writeText(text)
              }
            }}>
              <RiDownloadLine className="h-4 w-4" />
              Copy Summary
            </Button>
            <Button variant="outline" onClick={onClose}>Close</Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

// ══════════════════════════════════════════════
// ── Main Page ──
// ══════════════════════════════════════════════
export default function Page() {
  // ── Nav ──
  const [activeTab, setActiveTab] = useState('dashboard')

  // ── Sample Data Toggle ──
  const [showSampleData, setShowSampleData] = useState(false)

  // ── Voice Call State ──
  const [callActive, setCallActive] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([])
  const [thinking, setThinking] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [callError, setCallError] = useState<string | null>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const processorRef = useRef<ScriptProcessorNode | null>(null)
  const nextPlayTimeRef = useRef(0)
  const isMutedRef = useRef(false)
  const transcriptEndRef = useRef<HTMLDivElement | null>(null)
  const callDurationRef = useRef(0)

  // ── Records State ──
  const [records, setRecords] = useState<IntakeRecord[]>([])
  const [selectedRecord, setSelectedRecord] = useState<IntakeRecord | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  // ── Load records from localStorage on mount ──
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('medintake_records')
        if (stored) {
          const parsed = JSON.parse(stored)
          if (Array.isArray(parsed)) {
            setRecords(parsed)
          }
        }
      } catch {
        // ignore parse errors
      }
    }
  }, [])

  // ── Save records to localStorage ──
  const saveRecords = useCallback((newRecords: IntakeRecord[]) => {
    setRecords(newRecords)
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('medintake_records', JSON.stringify(newRecords))
      } catch {
        // ignore storage errors
      }
    }
  }, [])

  // ── Sync mute ref ──
  useEffect(() => {
    isMutedRef.current = isMuted
  }, [isMuted])

  // ── Auto-scroll transcript ──
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [transcript])

  // ── Records for display ──
  const displayRecords = showSampleData ? [...MOCK_RECORDS, ...records] : records

  const filteredRecords = displayRecords.filter(r => {
    const matchesSearch = !searchQuery ||
      (r.patient_name?.toLowerCase() ?? '').includes(searchQuery.toLowerCase()) ||
      (r.chief_complaint?.toLowerCase() ?? '').includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter
    return matchesSearch && matchesStatus
  })

  // ── Stats ──
  const completedCount = displayRecords.filter(r => r.status === 'completed').length
  const flaggedCount = displayRecords.filter(r => r.status === 'flagged').length
  const totalCalls = displayRecords.length
  const avgDuration = showSampleData ? '6:32' : (displayRecords.length > 0 ? (() => {
    let totalSecs = 0
    let count = 0
    displayRecords.forEach(r => {
      if (r.call_duration) {
        const parts = r.call_duration.split(':')
        if (parts.length === 2) {
          totalSecs += parseInt(parts[0] ?? '0', 10) * 60 + parseInt(parts[1] ?? '0', 10)
          count++
        }
      }
    })
    if (count === 0) return '0:00'
    const avg = Math.round(totalSecs / count)
    return `${Math.floor(avg / 60)}:${String(avg % 60).padStart(2, '0')}`
  })() : '0:00')

  // ── Voice Call Functions ──
  const playAudioChunk = useCallback((base64Audio: string, sampleRate: number) => {
    const audioContext = audioContextRef.current
    if (!audioContext) return

    const binaryString = atob(base64Audio)
    const bytes = new Uint8Array(binaryString.length)
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i)
    }
    const pcm16 = new Int16Array(bytes.buffer)
    const float32 = new Float32Array(pcm16.length)
    for (let i = 0; i < pcm16.length; i++) {
      float32[i] = pcm16[i] / 32768
    }

    const audioBuffer = audioContext.createBuffer(1, float32.length, sampleRate)
    audioBuffer.getChannelData(0).set(float32)
    const sourceNode = audioContext.createBufferSource()
    sourceNode.buffer = audioBuffer
    sourceNode.connect(audioContext.destination)

    const now = audioContext.currentTime
    const startTime = Math.max(now, nextPlayTimeRef.current)
    sourceNode.start(startTime)
    nextPlayTimeRef.current = startTime + audioBuffer.duration
  }, [])

  const cleanup = useCallback(() => {
    if (processorRef.current) {
      processorRef.current.disconnect()
      processorRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {})
      audioContextRef.current = null
    }
  }, [])

  const endCall = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    cleanup()
    setCallActive(false)
    setConnecting(false)
    setThinking(false)
  }, [cleanup])

  const parseTranscriptToRecord = useCallback((transcriptEntries: TranscriptEntry[], duration: number): IntakeRecord | null => {
    if (transcriptEntries.length < 2) return null
    const fullText = transcriptEntries.map(t => `${t.role}: ${t.text}`).join('\n')
    const mins = Math.floor(duration / 60)
    const secs = duration % 60

    return {
      id: generateUUID(),
      patient_name: 'Voice Intake Patient',
      date_of_birth: '',
      contact_number: '',
      insurance_info: '',
      chief_complaint: transcriptEntries.find(t => t.role === 'user')?.text ?? 'Not specified',
      symptom_details: [],
      associated_symptoms: '',
      current_medications: '',
      allergies: '',
      medical_history: '',
      clinical_flags: '',
      summary: fullText.slice(0, 500),
      status: 'completed',
      created_at: new Date().toISOString(),
      call_duration: `${mins}:${String(secs).padStart(2, '0')}`
    }
  }, [])

  const startCall = useCallback(async () => {
    setConnecting(true)
    setCallError(null)
    setTranscript([])
    callDurationRef.current = 0

    try {
      const res = await fetch('https://voice-sip.studio.lyzr.ai/session/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: AGENT_ID })
      })

      if (!res.ok) {
        throw new Error(`Session start failed: ${res.status}`)
      }

      const data = await res.json()
      const wsUrl = data?.wsUrl
      const sampleRate = data?.audioConfig?.sampleRate || 24000

      if (!wsUrl) throw new Error('No WebSocket URL received')

      const audioContext = new AudioContext({ sampleRate })
      audioContextRef.current = audioContext

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        }
      })
      streamRef.current = stream

      const source = audioContext.createMediaStreamSource(stream)
      const processor = audioContext.createScriptProcessor(4096, 1, 1)
      processorRef.current = processor

      const silentGain = audioContext.createGain()
      silentGain.gain.value = 0
      silentGain.connect(audioContext.destination)
      source.connect(processor)
      processor.connect(silentGain)

      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = () => {
        setCallActive(true)
        setConnecting(false)
        nextPlayTimeRef.current = 0
      }

      processor.onaudioprocess = (e) => {
        if (ws.readyState === WebSocket.OPEN && !isMutedRef.current) {
          const inputData = e.inputBuffer.getChannelData(0)
          const pcm16 = new Int16Array(inputData.length)
          for (let i = 0; i < inputData.length; i++) {
            const s = Math.max(-1, Math.min(1, inputData[i]))
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF
          }
          const base64 = btoa(String.fromCharCode(...new Uint8Array(pcm16.buffer)))
          ws.send(JSON.stringify({ type: 'audio', audio: base64, sampleRate }))
        }
      }

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)
          if (msg.type === 'audio' && msg.audio) {
            playAudioChunk(msg.audio, sampleRate)
          } else if (msg.type === 'transcript') {
            if (msg.final) {
              setTranscript(prev => [...prev, { role: msg.role || 'agent', text: msg.text || '' }])
            }
            setThinking(false)
          } else if (msg.type === 'thinking') {
            setThinking(true)
          } else if (msg.type === 'clear') {
            nextPlayTimeRef.current = 0
          } else if (msg.type === 'error') {
            setCallError(msg.message || 'Voice error occurred')
          }
        } catch (err) {
          console.error('WS message parse error', err)
        }
      }

      ws.onclose = () => {
        setCallActive(false)
        setConnecting(false)
        cleanup()
      }

      ws.onerror = () => {
        setCallActive(false)
        setConnecting(false)
        setCallError('WebSocket connection error')
        cleanup()
      }
    } catch (err) {
      console.error('Failed to start call:', err)
      setCallError(err instanceof Error ? err.message : 'Failed to start call')
      setConnecting(false)
    }
  }, [cleanup, playAudioChunk])

  const handleEndCall = useCallback(() => {
    // Save transcript as record if we have data
    if (transcript.length > 0) {
      const record = parseTranscriptToRecord(transcript, callDurationRef.current)
      if (record) {
        const newRecords = [record, ...records]
        saveRecords(newRecords)
        setStatusMessage('Intake record saved successfully')
        setTimeout(() => setStatusMessage(null), 3000)
      }
    }
    endCall()
  }, [transcript, records, saveRecords, endCall, parseTranscriptToRecord])

  // Track call duration
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null
    if (callActive) {
      callDurationRef.current = 0
      timer = setInterval(() => { callDurationRef.current += 1 }, 1000)
    }
    return () => { if (timer) clearInterval(timer) }
  }, [callActive])

  // ════════════════════════════════
  // ── Dashboard Screen ──
  // ════════════════════════════════
  function DashboardScreen() {
    return (
      <div className="space-y-6">
        {/* Status Message */}
        {statusMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-[0.875rem] text-sm flex items-center gap-2">
            <RiCheckboxCircleLine className="h-4 w-4 flex-shrink-0" />
            {statusMessage}
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={<RiPhoneLine className="h-5 w-5" />}
            label="Calls Today"
            value={showSampleData ? 12 : totalCalls}
            sublabel={showSampleData ? '+3 from yesterday' : undefined}
            accent
          />
          <StatCard
            icon={<RiCheckboxCircleLine className="h-5 w-5" />}
            label="Completed"
            value={showSampleData ? 9 : completedCount}
            sublabel={showSampleData ? '75% completion rate' : undefined}
          />
          <StatCard
            icon={<RiTimeLine className="h-5 w-5" />}
            label="Avg Duration"
            value={avgDuration}
            sublabel={showSampleData ? '-0:45 from avg' : undefined}
          />
          <StatCard
            icon={<RiAlertLine className="h-5 w-5" />}
            label="Flagged"
            value={showSampleData ? 2 : flaggedCount}
            sublabel={showSampleData ? 'Requires review' : undefined}
          />
        </div>

        {/* Voice Call Section */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <RiVoiceprintLine className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground" style={{ letterSpacing: '-0.01em' }}>Voice Intake Session</h3>
                <p className="text-xs text-muted-foreground">Start a new patient intake call with the AI agent</p>
              </div>
            </div>
            <AudioPulse active={callActive} />
          </div>

          {!callActive && !connecting && (
            <div className="text-center py-8">
              <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <RiPhoneLine className="h-8 w-8 text-primary" />
              </div>
              <p className="text-sm text-muted-foreground mb-4">Click below to start a new patient intake call. The AI agent will guide the patient through the intake process.</p>
              <Button
                onClick={startCall}
                size="lg"
                className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20 px-8"
              >
                <RiPhoneFill className="h-4 w-4" />
                Start Intake Call
              </Button>
              {callError && (
                <p className="mt-3 text-sm text-destructive flex items-center gap-1.5 justify-center">
                  <RiAlertLine className="h-4 w-4" />
                  {callError}
                </p>
              )}
            </div>
          )}

          {connecting && (
            <div className="text-center py-8">
              <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4 animate-pulse">
                <RiLoader4Line className="h-8 w-8 text-primary animate-spin" />
              </div>
              <p className="text-sm text-muted-foreground">Connecting to voice agent...</p>
              <p className="text-xs text-muted-foreground mt-1">Setting up microphone and establishing connection</p>
            </div>
          )}

          {callActive && (
            <div className="space-y-4">
              {/* Call Header */}
              <div className="flex items-center justify-between bg-muted/50 rounded-xl p-4">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                    <div className="absolute inset-0 w-3 h-3 rounded-full bg-emerald-500 animate-ping opacity-50" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Call Active</p>
                    <CallTimer active={callActive} />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsMuted(!isMuted)}
                    className={cn('gap-1.5', isMuted && 'bg-destructive/10 text-destructive border-destructive/30')}
                  >
                    {isMuted ? <RiMicOffLine className="h-4 w-4" /> : <RiMicLine className="h-4 w-4" />}
                    {isMuted ? 'Unmute' : 'Mute'}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleEndCall}
                    className="gap-1.5 shadow-md"
                  >
                    <RiStopCircleLine className="h-4 w-4" />
                    End Call
                  </Button>
                </div>
              </div>

              {/* Transcript */}
              <div className="rounded-xl border border-border bg-background/50">
                <div className="px-4 py-2.5 border-b border-border">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Live Transcript</p>
                </div>
                <ScrollArea className="h-[280px]">
                  <div className="p-4 space-y-3">
                    {transcript.length === 0 && !thinking && (
                      <p className="text-sm text-muted-foreground text-center py-8">Waiting for conversation to begin...</p>
                    )}
                    {transcript.map((entry, idx) => (
                      <div key={idx} className={cn('flex gap-3', entry.role === 'user' ? 'justify-end' : 'justify-start')}>
                        <div className={cn(
                          'max-w-[80%] rounded-xl px-3.5 py-2.5 text-sm',
                          entry.role === 'user'
                            ? 'bg-primary text-primary-foreground rounded-br-md'
                            : 'bg-muted text-foreground rounded-bl-md'
                        )}>
                          <p className="text-xs font-medium mb-1 opacity-70">
                            {entry.role === 'user' ? 'Patient' : 'AI Agent'}
                          </p>
                          {entry.text}
                        </div>
                      </div>
                    ))}
                    {thinking && (
                      <div className="flex gap-3 justify-start">
                        <div className="bg-muted rounded-xl px-3.5 py-2.5 rounded-bl-md">
                          <p className="text-xs font-medium mb-1 opacity-70">AI Agent</p>
                          <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '0ms' }} />
                            <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '150ms' }} />
                            <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '300ms' }} />
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={transcriptEndRef} />
                  </div>
                </ScrollArea>
              </div>
            </div>
          )}
        </GlassCard>

        {/* Recent Completions */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <RiFileListLine className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground" style={{ letterSpacing: '-0.01em' }}>Recent Completions</h3>
                <p className="text-xs text-muted-foreground">Latest patient intake sessions</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" className="text-xs text-muted-foreground gap-1" onClick={() => setActiveTab('records')}>
              View All
              <RiArrowRightSLine className="h-4 w-4" />
            </Button>
          </div>

          {displayRecords.length === 0 ? (
            <div className="text-center py-10">
              <RiFileListLine className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No intake records yet</p>
              <p className="text-xs text-muted-foreground mt-1">Start a voice call to create the first intake record, or toggle Sample Data</p>
            </div>
          ) : (
            <div className="space-y-2">
              {displayRecords.slice(0, 5).map(rec => (
                <div
                  key={rec.id}
                  onClick={() => setSelectedRecord(rec)}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <RiUserLine className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{rec.patient_name}</p>
                      <p className="text-xs text-muted-foreground truncate">{rec.chief_complaint}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <Badge variant="outline" className={cn('text-xs', getStatusColor(rec.status))}>
                      {getStatusIcon(rec.status)}
                      <span className="ml-1">{rec.status}</span>
                    </Badge>
                    <span className="text-xs text-muted-foreground">{formatTime(rec.created_at)}</span>
                    <RiArrowRightSLine className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    )
  }

  // ════════════════════════════════
  // ── Records Screen ──
  // ════════════════════════════════
  function RecordsScreen() {
    return (
      <div className="space-y-5">
        {/* Search & Filter */}
        <GlassCard className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by patient name or complaint..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-background/50"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-background/50">
                <div className="flex items-center gap-2">
                  <RiFilterLine className="h-4 w-4 text-muted-foreground" />
                  <SelectValue placeholder="Filter status" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="flagged">Flagged</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </GlassCard>

        {/* Records Table */}
        <GlassCard className="overflow-hidden">
          {filteredRecords.length === 0 ? (
            <div className="text-center py-16">
              <RiFileListLine className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                {searchQuery || statusFilter !== 'all' ? 'No records match your search criteria' : 'No intake records yet. Start a voice call to create records.'}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="font-semibold text-xs uppercase tracking-wider">Patient</TableHead>
                  <TableHead className="font-semibold text-xs uppercase tracking-wider">Date</TableHead>
                  <TableHead className="font-semibold text-xs uppercase tracking-wider">Primary Symptom</TableHead>
                  <TableHead className="font-semibold text-xs uppercase tracking-wider">Duration</TableHead>
                  <TableHead className="font-semibold text-xs uppercase tracking-wider">Status</TableHead>
                  <TableHead className="font-semibold text-xs uppercase tracking-wider w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map(rec => (
                  <TableRow
                    key={rec.id}
                    onClick={() => setSelectedRecord(rec)}
                    className="cursor-pointer hover:bg-muted/30 transition-colors"
                  >
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <RiUserLine className="h-3.5 w-3.5 text-primary" />
                        </div>
                        <span className="font-medium text-sm">{rec.patient_name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(rec.created_at)}</TableCell>
                    <TableCell className="text-sm max-w-[200px] truncate">{rec.chief_complaint}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <RiTimeLine className="h-3.5 w-3.5" />
                        {rec.call_duration}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn('text-xs flex items-center gap-1 w-fit', getStatusColor(rec.status))}>
                        {getStatusIcon(rec.status)}
                        {rec.status.charAt(0).toUpperCase() + rec.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <RiArrowRightSLine className="h-4 w-4 text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </GlassCard>

        {/* Record count */}
        {filteredRecords.length > 0 && (
          <p className="text-xs text-muted-foreground text-center">
            Showing {filteredRecords.length} of {displayRecords.length} records
          </p>
        )}
      </div>
    )
  }

  // ════════════════════════════════
  // ── Knowledge Base Screen ──
  // ════════════════════════════════
  function KnowledgeScreen() {
    return (
      <div className="space-y-6">
        <GlassCard className="p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <RiBookOpenLine className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground" style={{ letterSpacing: '-0.01em' }}>Symptom Questions Knowledge Base</h3>
              <p className="text-xs text-muted-foreground">Upload and manage symptom-based triage question sets for the intake agent</p>
            </div>
          </div>

          <div className="bg-muted/30 rounded-xl p-4 mb-5 flex items-start gap-3">
            <RiInformationLine className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-1">Supported Formats</p>
              <p>Upload PDF, DOCX, or TXT files containing structured symptom questionnaires, medical protocols, or triage guidelines. The agent will use these documents to guide patient intake conversations.</p>
            </div>
          </div>

          <KnowledgeBaseUpload
            ragId={RAG_ID}
            onUploadSuccess={() => {
              setStatusMessage('Document uploaded and processed successfully')
              setTimeout(() => setStatusMessage(null), 3000)
            }}
            onDeleteSuccess={(fileName) => {
              setStatusMessage(`Document "${fileName}" deleted successfully`)
              setTimeout(() => setStatusMessage(null), 3000)
            }}
          />
        </GlassCard>

        {/* KB Info Card */}
        <GlassCard className="p-5">
          <h4 className="text-sm font-semibold text-foreground mb-3">Knowledge Base Details</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">KB Name</p>
              <p className="font-medium">Symptom Questions Knowledge Base</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">RAG ID</p>
              <p className="font-mono text-xs">{RAG_ID}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-xs text-muted-foreground">Description</p>
              <p className="text-foreground/80">Medical symptom-based triage question sets for patient intake. Contains structured follow-up questions organized by symptom category including duration, severity, onset, associated symptoms, and medication inquiries.</p>
            </div>
          </div>
        </GlassCard>
      </div>
    )
  }

  // ════════════════════════════════
  // ── Main Render ──
  // ════════════════════════════════
  return (
    <div className="flex h-screen overflow-hidden bg-background" style={{ background: 'linear-gradient(135deg, hsl(160 40% 94%) 0%, hsl(180 35% 93%) 30%, hsl(160 35% 95%) 60%, hsl(140 40% 94%) 100%)' }}>
      {/* Sidebar */}
      <SidebarNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 border-b border-border backdrop-blur-[16px] bg-white/60 flex items-center justify-between px-6 flex-shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-foreground" style={{ letterSpacing: '-0.01em' }}>
              {activeTab === 'dashboard' && 'Dashboard'}
              {activeTab === 'records' && 'Intake Records'}
              {activeTab === 'knowledge' && 'Knowledge Base'}
            </h2>
            <p className="text-xs text-muted-foreground">
              {activeTab === 'dashboard' && 'Live calls and intake overview'}
              {activeTab === 'records' && 'Browse and review completed patient intakes'}
              {activeTab === 'knowledge' && 'Manage symptom question sets'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch
                id="sample-toggle"
                checked={showSampleData}
                onCheckedChange={setShowSampleData}
              />
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto p-6">
            {/* Global Status Message */}
            {statusMessage && activeTab !== 'dashboard' && (
              <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-[0.875rem] text-sm flex items-center gap-2">
                <RiCheckboxCircleLine className="h-4 w-4 flex-shrink-0" />
                {statusMessage}
              </div>
            )}

            {activeTab === 'dashboard' && <DashboardScreen />}
            {activeTab === 'records' && <RecordsScreen />}
            {activeTab === 'knowledge' && <KnowledgeScreen />}
          </div>
        </main>
      </div>

      {/* Record Detail Side Panel */}
      <RecordDetailPanel record={selectedRecord} onClose={() => setSelectedRecord(null)} />
    </div>
  )
}
