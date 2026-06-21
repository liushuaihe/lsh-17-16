import { useStore } from '@/store/useStore'
import {
  type StatusEvent,
  type CheckInRecord,
  getStageName,
  getRecentDays,
} from '@/utils/cultivation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Check,
  TrendingUp,
  TrendingDown,
  Skull,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  Flame,
  Play,
  X,
} from 'lucide-react'
import { useState, useEffect, useMemo } from 'react'

const REALM_COLORS: Record<string, { text: string; glow: string; bg: string }> = {
  '练气': { text: 'text-zinc-300', glow: 'rgba(180,180,200,0.3)', bg: 'from-zinc-800/20 to-zinc-900/20' },
  '筑基': { text: 'text-cyan-300', glow: 'rgba(100,200,255,0.3)', bg: 'from-cyan-900/20 to-cyan-950/20' },
  '金丹': { text: 'text-amber-300', glow: 'rgba(240,192,64,0.4)', bg: 'from-amber-900/20 to-amber-950/20' },
  '元婴': { text: 'text-purple-300', glow: 'rgba(180,120,255,0.3)', bg: 'from-purple-900/20 to-purple-950/20' },
  '化神': { text: 'text-rose-300', glow: 'rgba(255,100,120,0.3)', bg: 'from-rose-900/20 to-rose-950/20' },
  '合体': { text: 'text-emerald-300', glow: 'rgba(80,220,140,0.3)', bg: 'from-emerald-900/20 to-emerald-950/20' },
  '大乘': { text: 'text-yellow-200', glow: 'rgba(255,240,120,0.4)', bg: 'from-yellow-900/20 to-yellow-950/20' },
  '渡劫': { text: 'text-red-300', glow: 'rgba(255,80,60,0.5)', bg: 'from-red-900/20 to-red-950/20' },
}

function getSourceLabel(source?: string): string {
  switch (source) {
    case 'check_in':
      return '日常打卡'
    case 'retro_check_in':
      return '补签'
    case 'missed_day':
      return '断签'
    default:
      return '未知'
  }
}

function getRealmColors(stageName: string) {
  const realmName = getRealmNameByName(stageName)
  return REALM_COLORS[realmName] || REALM_COLORS['练气']
}

function getRealmNameByName(stageName: string): string {
  for (const realm of Object.keys(REALM_COLORS)) {
    if (stageName.startsWith(realm)) {
      return realm
    }
  }
  return '练气'
}

function getEventIcon(type: StatusEvent['type']) {
  switch (type) {
    case 'check_in':
      return <Check size={14} className="text-emerald-400" />
    case 'streak_bonus':
      return <Flame size={14} className="text-amber-400" />
    case 'breakthrough':
      return <Sparkles size={14} className="text-amber-300" />
    case 'fall':
      return <TrendingDown size={14} className="text-red-400" />
    case 'qi_deviation_start':
      return <Skull size={14} className="text-red-400" />
    case 'qi_deviation_end':
      return <TrendingUp size={14} className="text-emerald-400" />
    case 'qi_deviation_extend':
      return <AlertTriangle size={14} className="text-red-300" />
    case 'retro_check_in':
      return <RotateCcw size={14} className="text-blue-400" />
  }
}

function getEventColor(type: StatusEvent['type']) {
  switch (type) {
    case 'check_in':
      return 'border-emerald-500/30 bg-emerald-950/20'
    case 'streak_bonus':
      return 'border-amber-500/30 bg-amber-950/20'
    case 'breakthrough':
      return 'border-amber-400/40 bg-amber-900/30'
    case 'fall':
      return 'border-red-500/30 bg-red-950/20'
    case 'qi_deviation_start':
      return 'border-red-500/40 bg-red-900/30'
    case 'qi_deviation_end':
      return 'border-emerald-500/30 bg-emerald-950/20'
    case 'qi_deviation_extend':
      return 'border-red-400/30 bg-red-950/20'
    case 'retro_check_in':
      return 'border-blue-500/30 bg-blue-950/20'
  }
}

interface ReplayModalProps {
  event: StatusEvent | null
  onClose: () => void
}

function ReplayModal({ event, onClose }: ReplayModalProps) {
  const [phase, setPhase] = useState<'from' | 'transition' | 'to'>('from')
  const isBreakthrough = event?.type === 'breakthrough'
  const isFall = event?.type === 'fall'
  const hasNewFields = event?.fromStageName && event?.toStageName

  const fromStageName = useMemo(() => {
    if (!event) return ''
    if (event.fromStageName) return event.fromStageName
    if (event.type === 'breakthrough') {
      const idx = findStageIndexByName(event.stageName)
      return idx > 0 ? getStageName(idx - 1) : '凡人'
    }
    if (event.type === 'fall') {
      const idx = findStageIndexByName(event.stageName)
      return getStageName(idx + 1)
    }
    return event.stageName
  }, [event])

  const toStageName = useMemo(() => {
    if (!event) return ''
    if (event.toStageName) return event.toStageName
    return event.stageName
  }, [event])

  useEffect(() => {
    if (!event) return
    setPhase('from')
    const t1 = setTimeout(() => setPhase('transition'), 800)
    const t2 = setTimeout(() => setPhase('to'), 1800)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [event?.id])

  if (!event || (!isBreakthrough && !isFall)) return null

  const fromColors = getRealmColors(fromStageName)
  const toColors = getRealmColors(toStageName)
  const currentColors = phase === 'from' ? fromColors : toColors

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: 'spring', damping: 25 }}
          className="relative mx-4 w-full max-w-sm rounded-2xl border border-zinc-700/50 bg-zinc-900/95 p-6 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            className="absolute right-3 top-3 rounded-full p-1 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-300"
          >
            <X size={18} />
          </button>

          <h3 className="mb-4 text-center text-base font-bold text-zinc-200">
            {isBreakthrough ? '境界突破回放' : '境界跌落回放'}
          </h3>

          <div
            className={`relative mb-5 overflow-hidden rounded-xl border border-zinc-700/30 bg-gradient-to-b ${currentColors.bg} p-6`}
          >
            <motion.div
              className="absolute inset-0 opacity-40"
              animate={{
                background: [
                  `radial-gradient(circle at 30% 40%, ${currentColors.glow}, transparent 60%)`,
                  `radial-gradient(circle at 70% 60%, ${currentColors.glow}, transparent 60%)`,
                  `radial-gradient(circle at 30% 40%, ${currentColors.glow}, transparent 60%)`,
                ],
              }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />

            <div className="relative z-10 flex items-center justify-center gap-3">
              <motion.div
                key={`from-${event.id}`}
                initial={{ opacity: 1, x: 0, scale: 1 }}
                animate={
                  phase === 'from'
                    ? { opacity: 1, x: 0, scale: 1 }
                    : phase === 'transition'
                      ? { opacity: 0, x: -30, scale: 0.8 }
                      : { opacity: 0, x: -30, scale: 0.8 }
                }
                transition={{ duration: 0.6 }}
                className="text-center"
              >
                <div className="text-[10px] text-zinc-500">{isBreakthrough ? '突破前' : '跌落前'}</div>
                <div
                  className={`text-lg font-bold ${fromColors.text}`}
                  style={{ textShadow: `0 0 10px ${fromColors.glow}` }}
                >
                  {fromStageName}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={
                  phase === 'transition'
                    ? { opacity: 1, scale: [1, 1.3, 1], rotate: [0, 10, -10, 0] }
                    : { opacity: 0, scale: 0 }
                }
                transition={{ duration: 0.8 }}
                className="text-2xl"
              >
                {isBreakthrough ? '⚡' : '💔'}
              </motion.div>

              <motion.div
                key={`to-${event.id}`}
                initial={{ opacity: 0, x: 30, scale: 0.8 }}
                animate={
                  phase === 'to'
                    ? { opacity: 1, x: 0, scale: 1 }
                    : { opacity: 0, x: 30, scale: 0.8 }
                }
                transition={{ duration: 0.6 }}
                className="text-center"
              >
                <div className="text-[10px] text-zinc-500">{isBreakthrough ? '突破后' : '跌落后'}</div>
                <div
                  className={`text-lg font-bold ${toColors.text}`}
                  style={{ textShadow: `0 0 10px ${toColors.glow}` }}
                >
                  {toStageName}
                </div>
              </motion.div>
            </div>

            {phase === 'transition' && isBreakthrough && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="pointer-events-none absolute inset-0"
              >
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute left-1/2 top-1/2 h-1 w-1 rounded-full bg-amber-300"
                    initial={{ x: 0, y: 0, opacity: 0 }}
                    animate={{
                      x: Math.cos((i * Math.PI * 2) / 12) * 80,
                      y: Math.sin((i * Math.PI * 2) / 12) * 60,
                      opacity: [0, 1, 0],
                      scale: [0, 2, 0],
                    }}
                    transition={{ duration: 1, delay: i * 0.03 }}
                  />
                ))}
              </motion.div>
            )}

            {phase === 'transition' && isFall && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="pointer-events-none absolute inset-0"
              >
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute left-1/2 top-1/2 h-0.5 w-3 rounded-full bg-red-400"
                    initial={{ x: 0, y: -40, opacity: 0 }}
                    animate={{
                      y: 40,
                      opacity: [0, 1, 0],
                      x: (Math.random() - 0.5) * 60,
                    }}
                    transition={{ duration: 0.8, delay: i * 0.08 }}
                  />
                ))}
              </motion.div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-lg border border-zinc-700/30 bg-zinc-800/30 px-3 py-2">
              <span className="text-xs text-zinc-500">修为变化</span>
              <span
                className={`text-sm font-medium ${
                  (event.sourceExpDelta ?? event.expDelta) >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {(event.sourceExpDelta ?? event.expDelta) >= 0 ? '+' : ''}
                {event.sourceExpDelta ?? event.expDelta}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-zinc-700/30 bg-zinc-800/30 px-3 py-2">
              <span className="text-xs text-zinc-500">境界变化</span>
              {fromStageName === toStageName ? (
                <span className="text-sm font-medium text-zinc-500">未变</span>
              ) : (
                <span
                  className={`text-sm font-medium ${
                    event.stageDelta >= 0 ? 'text-amber-400' : 'text-red-400'
                  }`}
                >
                  {event.stageDelta >= 0 ? '↑ ' : '↓ '}
                  {Math.abs(event.stageDelta)} 层
                </span>
              )}
            </div>
            <div className="flex items-center justify-between rounded-lg border border-zinc-700/30 bg-zinc-800/30 px-3 py-2">
              <span className="text-xs text-zinc-500">触发来源</span>
              <span className="text-sm font-medium text-zinc-300">
                {hasNewFields ? getSourceLabel(event.source) : '历史记录'}
              </span>
            </div>
          </div>

          <div className="mt-4 text-center text-[10px] text-zinc-600">
            {new Date(event.timestamp).toLocaleString('zh-CN')}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

function findStageIndexByName(stageName: string): number {
  for (let i = 0; i < 100; i++) {
    if (getStageName(i) === stageName) return i
  }
  return 0
}

function ExpChart({ records }: { records: CheckInRecord[] }) {
  const filtered = records.filter((r) => r.checkedIn)
  if (filtered.length < 2) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-zinc-500">
        需要至少2天打卡记录才能展示走势
      </div>
    )
  }

  const maxExp = Math.max(...filtered.map((r) => r.expGained), 1)
  const width = 100
  const height = 120

  const points = filtered.map((r, i) => {
    const x = (i / (filtered.length - 1)) * width
    const y = height - (r.expGained / maxExp) * (height - 10) - 5
    return `${x},${y}`
  })

  const areaPoints = [
    `0,${height}`,
    ...points,
    `${width},${height}`,
  ].join(' ')

  const linePoints = points.join(' ')

  return (
    <div className="relative">
      <svg
        viewBox={`0 -5 ${width} ${height + 10}`}
        className="w-full"
        preserveAspectRatio="none"
        style={{ height: 160 }}
      >
        <defs>
          <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f0c040" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#f0c040" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={areaPoints} fill="url(#expGrad)" />
        <polyline
          points={linePoints}
          fill="none"
          stroke="#f0c040"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {filtered.map((r, i) => {
          const x = (i / (filtered.length - 1)) * width
          const y = height - (r.expGained / maxExp) * (height - 10) - 5
          return (
            <circle
              key={r.date}
              cx={x}
              cy={y}
              r="2"
              fill={r.inQiDeviation ? '#e03030' : r.isRetro ? '#4080ff' : '#f0c040'}
              stroke={r.inQiDeviation ? '#e03030' : r.isRetro ? '#4080ff' : '#f0c040'}
              strokeWidth="1"
            />
          )
        })}
      </svg>
      <div className="mt-2 flex justify-between text-[10px] text-zinc-600">
        <span>{filtered[0]?.date.slice(5)}</span>
        <span>{filtered[filtered.length - 1]?.date.slice(5)}</span>
      </div>
    </div>
  )
}

export default function History() {
  const { events, config, checkInRecords } = useStore()
  const [replayEvent, setReplayEvent] = useState<StatusEvent | null>(null)

  const last30Days = getRecentDays(30, config)
  const chartRecords = last30Days.map(
    (d) => checkInRecords[d] || { date: d, checkedIn: false, isRetro: false, expGained: 0, multiplier: 0, inQiDeviation: false }
  )

  const sortedEvents = [...events].reverse().slice(0, 50)

  const totalExp = events.reduce((sum, e) => sum + e.expDelta, 0)
  const breakthroughs = events.filter((e) => e.type === 'breakthrough').length
  const qiDeviations = events.filter((e) => e.type === 'qi_deviation_start').length

  return (
    <div className="mx-auto max-w-lg space-y-5 px-4 py-6">
      <div>
        <h2 className="mb-3 text-lg font-bold text-zinc-200">修为走势</h2>
        <div className="rounded-xl border border-zinc-700/30 bg-zinc-800/30 p-4">
          <ExpChart records={chartRecords} />
          <div className="mt-2 flex justify-center gap-4 text-[10px] text-zinc-500">
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-amber-400" />
              正常
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-red-400" />
              走火入魔
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-blue-400" />
              补签
            </span>
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-bold text-zinc-200">修炼总览</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-zinc-700/30 bg-zinc-800/30 p-3">
            <div className="text-xs text-zinc-500">累计修为</div>
            <div className="text-lg font-bold text-amber-400">{totalExp.toLocaleString()}</div>
          </div>
          <div className="rounded-lg border border-zinc-700/30 bg-zinc-800/30 p-3">
            <div className="text-xs text-zinc-500">当前境界</div>
            <div className="text-lg font-bold text-amber-300">{getStageName(useStore.getState().cultivator.stageIndex)}</div>
          </div>
          <div className="rounded-lg border border-zinc-700/30 bg-zinc-800/30 p-3">
            <div className="text-xs text-zinc-500">突破次数</div>
            <div className="text-lg font-bold text-emerald-400">{breakthroughs}</div>
          </div>
          <div className="rounded-lg border border-zinc-700/30 bg-zinc-800/30 p-3">
            <div className="text-xs text-zinc-500">走火入魔</div>
            <div className="text-lg font-bold text-red-400">{qiDeviations}次</div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-bold text-zinc-200">事件记录</h2>
        <div className="space-y-2">
          {sortedEvents.length === 0 && (
            <p className="py-8 text-center text-sm text-zinc-500">尚无修炼记录</p>
          )}
          {sortedEvents.map((event, idx) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(idx * 0.03, 0.5) }}
              className={`flex items-start gap-3 rounded-lg border p-3 ${getEventColor(event.type)}`}
            >
              <div className="mt-0.5">{getEventIcon(event.type)}</div>
              <div className="flex-1">
                <p className="text-sm text-zinc-200">{event.description}</p>
                <div className="mt-1 flex items-center gap-3 text-[10px] text-zinc-500">
                  <span>{new Date(event.timestamp).toLocaleString('zh-CN')}</span>
                  {event.expDelta !== 0 && (
                    <span className={event.expDelta > 0 ? 'text-emerald-400' : 'text-red-400'}>
                      {event.expDelta > 0 ? '+' : ''}{event.expDelta} 修为
                    </span>
                  )}
                  {event.stageDelta !== 0 && (
                    <span className={event.stageDelta > 0 ? 'text-amber-400' : 'text-red-400'}>
                      {event.stageDelta > 0 ? '↑' : '↓'} {event.stageName}
                    </span>
                  )}
                </div>
              </div>
              {(event.type === 'breakthrough' || event.type === 'fall') && (
                <button
                  onClick={() => setReplayEvent(event)}
                  className="flex items-center gap-1 rounded-md border border-zinc-600/30 bg-zinc-800/40 px-2 py-1 text-[10px] text-zinc-400 transition hover:border-zinc-500/50 hover:bg-zinc-700/40 hover:text-zinc-200"
                >
                  <Play size={10} />
                  回放
                </button>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      <ReplayModal event={replayEvent} onClose={() => setReplayEvent(null)} />
    </div>
  )
}
