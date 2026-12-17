/**
 * Volume slider and mute button
 */

import { Volume1, Volume2, VolumeX } from 'lucide-react'
import { usePlayerStore } from '@/stores/playerStore'
import { Button } from '@/components/common/Button'

export function VolumeControl() {
  const { volume, isMuted, setVolume, toggleMute } = usePlayerStore()
  const Icon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2

  return (
    <div className="flex items-center gap-1">
      <Button variant="icon" size="sm" onClick={toggleMute} aria-label={isMuted ? 'Unmute' : 'Mute'} aria-pressed={isMuted}>
        <Icon className="h-5 w-5" />
      </Button>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={isMuted ? 0 : volume}
        onChange={(e) => setVolume(Number(e.target.value))}
        aria-label="Volume"
        className="w-24 h-1 cursor-pointer accent-brand-green"
      />
    </div>
  )
}
