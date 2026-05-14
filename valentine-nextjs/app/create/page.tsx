'use client'

import { useWizard } from '@/hooks/useWizard'
import Step1Identity from '@/components/wizard/Step1Identity'
import Step2Letter from '@/components/wizard/Step2Letter'
import Step3Photos from '@/components/wizard/Step3Photos'
import Step4Songs from '@/components/wizard/Step4Songs'
import Step5Extras from '@/components/wizard/Step5Extras'
import Step6Review from '@/components/wizard/Step6Review'

export default function CreatePage() {
  const wizard = useWizard()

  return (
    <div data-theme="rose">
      {wizard.step === 1 && (
        <Step1Identity data={wizard.data} update={wizard.update} onNext={wizard.next} />
      )}
      {wizard.step === 2 && (
        <Step2Letter data={wizard.data} update={wizard.update} onNext={wizard.next} onBack={wizard.back} />
      )}
      {wizard.step === 3 && (
        <Step3Photos data={wizard.data} update={wizard.update} onNext={wizard.next} onBack={wizard.back} />
      )}
      {wizard.step === 4 && (
        <Step4Songs data={wizard.data} update={wizard.update} onNext={wizard.next} onBack={wizard.back} />
      )}
      {wizard.step === 5 && (
        <Step5Extras data={wizard.data} update={wizard.update} onNext={wizard.next} onBack={wizard.back} />
      )}
      {wizard.step === 6 && (
        <Step6Review
          data={wizard.data}
          onBack={wizard.back}
          submit={wizard.submit}
          submitting={wizard.submitting}
          error={wizard.error}
        />
      )}
    </div>
  )
}
