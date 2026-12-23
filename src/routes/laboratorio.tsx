import { createFileRoute } from '@tanstack/react-router'
import { CombatLab } from '@/components/game/combat-lab'

export const Route = createFileRoute('/laboratorio')({
  head: () => ({ meta: [{ title: 'Laboratorio de combate · Morles Royale' }] }),
  component: CombatLab,
})
