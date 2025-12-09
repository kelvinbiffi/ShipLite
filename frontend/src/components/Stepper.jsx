import { useState } from 'react'

export default function Stepper({ steps, currentStep, onStepClick, canOpenStep, disabled = false }) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const stepNumber = index + 1
          const isCompleted = stepNumber < currentStep
          const isCurrent = stepNumber === currentStep
          // Allow clicking only if the step can be opened (all previous steps completed) and not disabled
          const isClickable = !disabled && onStepClick && canOpenStep && canOpenStep(stepNumber)

          return (
            <div key={step.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <button
                  type="button"
                  onClick={() => isClickable && onStepClick(stepNumber)}
                  disabled={!isClickable}
                  className={`relative flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${
                    disabled && stepNumber !== 4
                      ? 'border-gray-200 bg-gray-50 text-gray-300 cursor-not-allowed opacity-60'
                      : isCurrent
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : isCompleted
                      ? 'border-blue-600 bg-blue-600 text-white cursor-pointer hover:bg-blue-700'
                      : isClickable
                      ? 'border-gray-300 bg-white text-gray-600 hover:border-gray-400 hover:bg-gray-50'
                      : 'border-gray-200 bg-gray-50 text-gray-300'
                  } ${isClickable && !disabled ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'}`}
                >
                  {isCompleted ? (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span className="font-semibold">{stepNumber}</span>
                  )}
                </button>
                <div className="mt-2 text-center">
                  <p className={`text-xs font-medium ${
                    isCurrent ? 'text-blue-600' : isCompleted ? 'text-gray-600' : 'text-gray-400'
                  }`}>
                    {step.title}
                  </p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-4 ${
                  isCompleted ? 'bg-blue-600' : 'bg-gray-300'
                }`} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

