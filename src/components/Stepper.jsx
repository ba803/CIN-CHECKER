import { STEPS } from '../constants/rocCodes.js';

export default function Stepper({ currentStep, maxVisitedStep, onStepClick }) {
  return (
    <nav
      className="bg-white border border-[#CBD5E1] rounded-lg px-4 sm:px-6 py-3.5 overflow-x-auto"
      aria-label="Validation steps"
    >
      <ol className="flex items-center gap-2 sm:gap-4 min-w-max">
        {STEPS.map((step, idx) => {
          const isCompleted = step.id < currentStep;
          const isActive = step.id === currentStep;
          const isClickable = step.id <= maxVisitedStep;

          const labelCls = isActive
            ? 'text-[#0F172A] font-semibold'
            : isCompleted
            ? 'text-[#334155] font-medium'
            : 'text-[#64748B] font-normal';

          return (
            <li key={step.id} className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepClick(step.id)}
                className={`flex items-center gap-2 text-xs sm:text-sm transition ${
                  isClickable ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
                }`}
              >
                {isCompleted ? (
                  <span className="w-5 h-5 rounded-full bg-[#16A34A] text-white flex items-center justify-center flex-shrink-0">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                ) : isActive ? (
                  <span className="w-5 h-5 rounded-full bg-[#1D4ED8] text-white text-[11px] font-semibold flex items-center justify-center flex-shrink-0">
                    {step.id}
                  </span>
                ) : (
                  <span className="w-5 h-5 rounded-full bg-[#E2E8F0] text-[#64748B] text-[11px] font-semibold flex items-center justify-center flex-shrink-0">
                    {step.id}
                  </span>
                )}
                <span className={labelCls}>{step.label}</span>
              </button>

              {idx < STEPS.length - 1 && (
                <svg className="w-4 h-4 text-[#94A3B8] flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
