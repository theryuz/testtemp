'use client'

import { MartialArtsLayout } from '@/components/layouts/MartialArtsLayout'

interface MartialArtsLayoutWrapperProps {
  children: React.ReactNode
}

export default function MartialArtsLayoutWrapper({ children }: MartialArtsLayoutWrapperProps) {
  return (
    <MartialArtsLayout>
      {children}
    </MartialArtsLayout>
  )
}