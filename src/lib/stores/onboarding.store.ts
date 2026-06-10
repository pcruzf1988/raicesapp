import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type {
  OnboardingStep1,
  OnboardingStep2,
  OnboardingStep3,
} from '@/lib/validators/profile.schemas'

// Onboarding spans 3 pages; partial state is held here with sessionStorage
// persistence so a mid-flow refresh doesn't lose what was already entered.
type State = {
  step1?: OnboardingStep1
  step2?: OnboardingStep2
  step3?: OnboardingStep3
  setStep1: (data: OnboardingStep1) => void
  setStep2: (data: OnboardingStep2) => void
  setStep3: (data: OnboardingStep3) => void
  reset: () => void
}

export const useOnboardingStore = create<State>()(
  persist(
    (set) => ({
      setStep1: (step1) => set({ step1 }),
      setStep2: (step2) => set({ step2 }),
      setStep3: (step3) => set({ step3 }),
      reset: () => set({ step1: undefined, step2: undefined, step3: undefined }),
    }),
    {
      name: 'raices-onboarding',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
)
