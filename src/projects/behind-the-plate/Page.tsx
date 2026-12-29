import PitchSimulator from './PitchSimulator.tsx'
import { pitchPlayerData } from './pitchPlayers.ts'

export default function Page() {
  return <PitchSimulator pitchers={pitchPlayerData.pitchers} batters={pitchPlayerData.batters} />
}
