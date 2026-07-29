import { CheckCircle2 } from "lucide-react";

interface Step {
  label: string;
  done?: boolean;
  current?: boolean;
}

export function OnboardingSteps({ steps }: { steps: Step[] }) {
  return (
    <div className="flex items-center gap-0 mb-10">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center gap-1.5">
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold transition ${
                step.done
                  ? "bg-green-500 text-white"
                  : step.current
                  ? "bg-accent text-accent-foreground ring-4 ring-accent/20"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {step.done ? <CheckCircle2 size={15} /> : <span>{i + 1}</span>}
            </div>
            <span
              className={`text-xs font-medium hidden sm:block ${
                step.current ? "text-foreground" : step.done ? "text-green-600 dark:text-green-400" : "text-muted-foreground"
              }`}
            >
              {step.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={`flex-1 h-px mx-3 mb-5 ${step.done ? "bg-green-400" : "bg-border"}`} />
          )}
        </div>
      ))}
    </div>
  );
}
