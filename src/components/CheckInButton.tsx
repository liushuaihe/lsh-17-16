import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/store/useStore'
import ParticleBurst from './ParticleBurst'
import { getStageName, getExpRequiredForStage, BASE_EXP, getStreakMultiplier } from '@/utils/cultivation'

interface CheckInButtonProps {
  onCheckIn?: () => void
}

export default function CheckInButton({ onCheckIn }: CheckInButtonProps) {
  const { cultivator, doCheckIn, getTodayRecord } = useStore()
  const [burstActive, setBurstActive] = useState(false)
  const [showExp, setShowExp] = useState(false)
  const [lastExp, setLastExp] = useState(0)
  const [lastMultiplier, setLastMultiplier] = useState(1)

  const todayRecord = getTodayRecord()
  const alreadyCheckedIn = !!todayRecord?.checkedIn

  const handleCheckIn = useCallback(() => {
    if (alreadyCheckedIn) return

    const result = doCheckIn()
    if (result.success) {
      const exp = BASE_EXP * getStreakMultiplier(cultivator.streakDays + 1) * (cultivator.inQiDeviation ? 0.5 : 1)
      setLastExp(Math.floor(exp))
      setLastMultiplier(getStreakMultiplier(cultivator.streakDays + 1))
      setBurstActive(true)
      setShowExp(true)
      setTimeout(() => setShowExp(false), 2000)
      onCheckIn?.()
    }
  }, [alreadyCheckedIn, doCheckIn, cultivator, onCheckIn])

  return (
    <div className="relative flex flex-col items-center justify-center py-6">
      <div className="relative">
        <ParticleBurst
          active={burstActive}
          onComplete={() => setBurstActive(false)}
        />

        <motion.button
          onClick={handleCheckIn}
          disabled={alreadyCheckedIn}
          className={`relative flex h-32 w-32 items-center justify-center rounded-full border-2 font-bold transition-all ${
            alreadyCheckedIn
              ? 'cursor-default border-zinc-600 bg-zinc-800/50 text-zinc-500'
              : 'cursor-pointer border-amber-500/60 bg-gradient-to-b from-amber-900/40 to-amber-950/60 text-amber-200 hover:border-amber-400 hover:from-amber-800/50 hover:to-amber-900/60'
          }`}
          whileHover={!alreadyCheckedIn ? { scale: 1.05 } : {}}
          whileTap={!alreadyCheckedIn ? { scale: 0.95 } : {}}
        >
          {!alreadyCheckedIn && (
            <motion.div
              className="absolute inset-0 rounded-full"
              animate={{
                boxShadow: [
                  '0 0 15px rgba(240,192,64,0.2), 0 0 30px rgba(240,192,64,0.1)',
                  '0 0 25px rgba(240,192,64,0.4), 0 0 50px rgba(240,192,64,0.2)',
                  '0 0 15px rgba(240,192,64,0.2), 0 0 30px rgba(240,192,64,0.1)',
                ],
              }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
          <div className="relative z-10 flex flex-col items-center">
            {alreadyCheckedIn ? (
              <>
                <span className="text-lg text-zinc-400">✓</span>
                <span className="text-xs">今日已修炼</span>
              </>
            ) : (
              <>
                <span className="font-display text-2xl text-amber-200">修</span>
                <span className="text-[10px] text-amber-300/70">点击修炼</span>
              </>
            )}
          </div>
        </motion.button>
      </div>

      <AnimatePresence>
        {showExp && (
          <motion.div
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: 1, y: -40 }}
            exit={{ opacity: 0, y: -60 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className="absolute top-4 text-lg font-bold text-amber-400"
          >
            +{lastExp} 修为 ×{lastMultiplier.toFixed(1)}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 text-center">
        <p className="text-sm text-zinc-500">
          {getStageName(cultivator.stageIndex)} · 第{cultivator.stageIndex + 1}阶
        </p>
        <p className="mt-1 text-xs text-zinc-600">
          下一阶需 {getExpRequiredForStage(cultivator.stageIndex).toLocaleString()} 修为
        </p>
      </div>
    </div>
  )
}
