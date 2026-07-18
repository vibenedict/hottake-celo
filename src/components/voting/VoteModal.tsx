'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronRight, Loader2, CheckCircle } from 'lucide-react'
import { DailyQuestion } from '@/types'
import { QuestionIcon } from '@/components/ui/QuestionIcon'

interface VoteModalProps {
  question: DailyQuestion
  isOpen: boolean
  onClose: () => void
  onSubmit: (votedYes: boolean, prediction: number) => void
  step: 'idle' | 'approving' | 'voting' | 'done' | 'error'
  error: string | null
  txHash?: string
  preselectedVote?: 'yes' | 'no'
  tokenSymbol?: string
}

type VoteStep = 'choose' | 'predict'

export function VoteModal({ question, isOpen, onClose, onSubmit, step, error, txHash, preselectedVote, tokenSymbol = 'USDC' }: VoteModalProps) {
  const [voteStep, setVoteStep] = useState<VoteStep>('choose')
  const [selectedVote, setSelectedVote] = useState<'yes' | 'no' | null>(null)
  const [prediction, setPrediction] = useState(50)
  const sliderRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setSelectedVote(preselectedVote ?? null)
      setVoteStep(preselectedVote ? 'predict' : 'choose')
      setPrediction(50)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  useEffect(() => {
    if (sliderRef.current) sliderRef.current.style.setProperty('--value', `${prediction}%`)
  }, [prediction])

  const handleVoteSelect = (vote: 'yes' | 'no') => {
    setSelectedVote(vote)
    setTimeout(() => setVoteStep('predict'), 150)
  }

  const isBusy = step === 'approving' || step === 'voting'

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
            onClick={!isBusy ? onClose : undefined}
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-50 rounded-t-ht-sheet overflow-hidden"
            style={{ maxHeight: '92dvh', background: 'var(--ht-surface)', borderTop: '1px solid var(--ht-border-strong)' }}
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-9 h-1 rounded-full" style={{ background: 'var(--ht-border-strong)' }} />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-2 pb-4">
              <div>
                <p className="ht-mono" style={{ fontSize: 11.5, color: 'var(--ht-text3)', letterSpacing: '.04em' }}>
                  {voteStep === 'choose' ? 'STEP 1 OF 2 · PICK A SIDE' : 'STEP 2 OF 2 · PREDICT THE CROWD'}
                </p>
                <h3 className="ht-display" style={{ fontSize: 19, color: 'var(--ht-text1)' }}>
                  {voteStep === 'choose' ? question.question : 'Predict the crowd %'}
                </h3>
              </div>
              {!isBusy && (
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-full flex items-center justify-center active:scale-90 transition-transform flex-shrink-0"
                  style={{ background: 'var(--ht-surface)', border: '1px solid var(--ht-border)' }}
                >
                  <X size={15} style={{ color: 'var(--ht-text2)' }} />
                </button>
              )}
            </div>

            {/* Progress */}
            <div className="flex gap-1.5 px-5 mb-4">
              {(['choose', 'predict'] as VoteStep[]).map((s) => (
                <div
                  key={s}
                  className="h-1 rounded-full transition-all duration-300"
                  style={{
                    flex: voteStep === s ? 2 : 1,
                    background: voteStep === s || (voteStep === 'predict' && s === 'choose')
                      ? 'var(--ht-coral)'
                      : 'var(--ht-border-strong)',
                  }}
                />
              ))}
            </div>

            <div className="px-5 pb-8 overflow-y-auto">

              {/* Question preview */}
              <div
                className="rounded-ht-md p-3.5 mb-4 flex items-center gap-3"
                style={{ background: 'var(--ht-surface)', border: '1px solid var(--ht-border)' }}
              >
                <div
                  className="w-9 h-9 rounded-ht-sm flex items-center justify-center flex-shrink-0"
                  style={{ background: 'var(--ht-border-strong)' }}
                >
                  <QuestionIcon category={question.category} size={18} />
                </div>
                <p style={{ fontSize: 14, color: 'var(--ht-text1)', lineHeight: '18px' }}>
                  {question.question}
                </p>
              </div>

              {/* DONE */}
              {step === 'done' && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center gap-4 py-6">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{ background: 'var(--ht-green-dim)' }}>
                    <CheckCircle size={32} style={{ color: 'var(--ht-green)' }} />
                  </div>
                  <div className="text-center">
                    <h4 className="ht-display" style={{ fontSize: 18, color: 'var(--ht-text1)' }}>HotTake Submitted!</h4>
                    <p style={{ fontSize: 14, color: 'var(--ht-text2)', marginTop: 6 }}>
                      Voted{' '}
                      <span className="ht-mono font-bold" style={{ color: selectedVote === 'yes' ? 'var(--ht-green)' : 'var(--ht-red)' }}>
                        {selectedVote === 'yes' ? question.yesLabel : question.noLabel}
                      </span>
                      {' '}· predicted{' '}
                      <span className="ht-mono font-bold" style={{ color: 'var(--ht-text1)' }}>{prediction}% YES</span>
                    </p>
                  </div>
                  {txHash && (
                    <a href={`https://celoscan.io/tx/${txHash}`} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1"
                      style={{ fontSize: 13, fontWeight: 500, color: 'var(--ht-coral)' }}>
                      View on CeloScan <ChevronRight size={13} />
                    </a>
                  )}
                  <button onClick={onClose} className="ht-btn-primary" style={{ height: 48 }}>
                    See Live Results
                  </button>
                </motion.div>
              )}

              {/* ERROR */}
              {step === 'error' && (
                <div className="rounded-ht-md p-4 mb-4"
                  style={{ background: 'var(--ht-red-dim)', border: '1px solid rgba(232,70,95,0.3)' }}>
                  <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--ht-red)' }}>Transaction failed</p>
                  <p style={{ fontSize: 12, color: 'var(--ht-text3)', marginTop: 4 }}>
                    {error ?? 'Something went wrong. Please try again.'}
                  </p>
                  <button onClick={() => setVoteStep('choose')}
                    style={{ fontSize: 14, fontWeight: 600, color: 'var(--ht-coral)', marginTop: 10 }}>
                    Try again
                  </button>
                </div>
              )}

              {/* BUSY */}
              {isBusy && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="flex flex-col items-center gap-4 py-6">
                  <Loader2 size={32} className="animate-spin" style={{ color: 'var(--ht-coral)' }} />
                  <div className="text-center">
                    <h4 className="ht-display" style={{ fontSize: 16, color: 'var(--ht-text1)' }}>
                      {step === 'approving' ? `Approving ${tokenSymbol}…` : 'Submitting vote…'}
                    </h4>
                    <p style={{ fontSize: 13, color: 'var(--ht-text3)', marginTop: 4 }}>
                      {step === 'approving' ? 'Confirm in your wallet' : 'Broadcasting to Celo'}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* STEP 1: CHOOSE */}
              {step === 'idle' && voteStep === 'choose' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2.5">
                  <p className="ht-mono" style={{ fontSize: 11.5, color: 'var(--ht-text3)', marginBottom: 4 }}>
                    PICK A SIDE TO CONTINUE
                  </p>
                  <div className="flex gap-2.5">
                    <button
                      onClick={() => handleVoteSelect('yes')}
                      className={`ht-btn-outline-yes flex-1 ${selectedVote === 'yes' ? 'active' : ''}`}
                      style={{ padding: 20, fontSize: 15 }}
                    >
                      {question.yesLabel}
                    </button>
                    <button
                      onClick={() => handleVoteSelect('no')}
                      className={`ht-btn-outline-no flex-1 ${selectedVote === 'no' ? 'active' : ''}`}
                      style={{ padding: 20, fontSize: 15 }}
                    >
                      {question.noLabel}
                    </button>
                  </div>
                  <button onClick={onClose} className="w-full text-center" style={{ padding: 12, fontSize: 12, color: 'var(--ht-text3)' }}>
                    Cancel
                  </button>
                </motion.div>
              )}

              {/* STEP 2: PREDICT */}
              {step === 'idle' && voteStep === 'predict' && (
                <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }} className="space-y-5">

                  {/* Position label */}
                  <div className="flex items-center gap-2">
                    <span
                      className="ht-mono font-bold"
                      style={{
                        fontSize: 10.5,
                        color: selectedVote === 'yes' ? 'var(--ht-green)' : 'var(--ht-red)',
                        letterSpacing: '.06em',
                        textTransform: 'uppercase',
                      }}
                    >
                      POSITION: {selectedVote?.toUpperCase()}
                    </span>
                    <button onClick={() => setVoteStep('choose')}
                      className="ml-auto" style={{ fontSize: 12, color: 'var(--ht-text3)' }}>
                      Change
                    </button>
                  </div>

                  {/* Big number */}
                  <div className="text-center">
                    <p style={{ fontSize: 12, color: 'var(--ht-text3)', marginBottom: 6 }}>
                      What % of people voted YES?
                    </p>
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="ht-mono font-semibold" style={{ fontSize: 42, color: 'var(--ht-coral)', lineHeight: 1 }}>
                        {prediction}
                      </span>
                      <span className="ht-mono" style={{ fontSize: 20, color: 'var(--ht-text3)' }}>%</span>
                    </div>
                  </div>

                  <input
                    ref={sliderRef}
                    type="range" min={0} max={100} value={prediction}
                    onChange={(e) => setPrediction(Number(e.target.value))}
                    className="ht-slider"
                    aria-label="Prediction percentage"
                    style={{
                      '--value': `${prediction}%`,
                      background: `linear-gradient(90deg, var(--ht-coral) ${prediction}%, var(--ht-border-strong) ${prediction}%)`,
                      borderRadius: 2,
                    } as React.CSSProperties}
                  />
                  <div className="flex justify-between ht-mono" style={{ fontSize: 10, color: 'var(--ht-text3)' }}>
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>

                  {/* Quick picks */}
                  <div className="flex gap-2 justify-center flex-wrap">
                    {[10, 25, 50, 75, 90].map((v) => (
                      <button key={v} onClick={() => setPrediction(v)}
                        className="px-3 py-1.5 rounded-full font-semibold transition-all active:scale-90 ht-mono"
                        style={{
                          fontSize: 12,
                          background: prediction === v ? 'var(--ht-coral)' : 'var(--ht-border-strong)',
                          color: prediction === v ? 'black' : 'var(--ht-text2)',
                          border: `1px solid ${prediction === v ? 'var(--ht-coral)' : 'var(--ht-border)'}`,
                        }}>
                        {v}%
                      </button>
                    ))}
                  </div>

                  {/* Submit */}
                  <motion.button whileTap={{ scale: 0.97 }}
                    onClick={() => { if (selectedVote) onSubmit(selectedVote === 'yes', prediction) }}
                    className="ht-btn-primary">
                    Lock in · 0.05 {tokenSymbol}
                  </motion.button>
                  <button onClick={() => setVoteStep('choose')} className="w-full text-center" style={{ padding: 4, fontSize: 12, color: 'var(--ht-text3)' }}>
                    Back
                  </button>

                  <p className="text-center ht-mono" style={{ fontSize: 11, color: 'var(--ht-text3)' }}>
                    Non-refundable · Results at midnight · On Celo
                  </p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
