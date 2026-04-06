import { PredictionResponse } from "./services/api";

interface PredictionResultProps {
  result: PredictionResponse;
}

const SEVERITY_CONFIG: Record<
  number,
  {
    color: string;
    bg: string;
    border: string;
    dot: string;
    title: string;
    recommendation: string;
    barColor: string;
  }
> = {
  0: {
    color: "text-emerald-400",
    bg: "bg-emerald-500/5",
    border: "border-emerald-500/20",
    dot: "bg-emerald-400",
    title: "No DR",
    recommendation: "No diabetic retinopathy detected. Continue regular eye exams.",
    barColor: "from-emerald-500 to-emerald-400",
  },
  1: {
    color: "text-yellow-400",
    bg: "bg-yellow-500/5",
    border: "border-yellow-500/20",
    dot: "bg-yellow-400",
    title: "Mild DR",
    recommendation: "Mild signs detected. Schedule regular monitoring with your ophthalmologist.",
    barColor: "from-yellow-500 to-yellow-400",
  },
  2: {
    color: "text-orange-400",
    bg: "bg-orange-500/5",
    border: "border-orange-500/20",
    dot: "bg-orange-400",
    title: "Moderate DR",
    recommendation: "Moderate signs detected. Consult an ophthalmologist soon.",
    barColor: "from-orange-500 to-orange-400",
  },
  3: {
    color: "text-red-400",
    bg: "bg-red-500/5",
    border: "border-red-500/20",
    dot: "bg-red-400",
    title: "Severe DR",
    recommendation: "Severe signs detected. Urgent specialist referral needed.",
    barColor: "from-red-500 to-red-400",
  },
  4: {
    color: "text-red-300",
    bg: "bg-red-500/8",
    border: "border-red-400/25",
    dot: "bg-red-400",
    title: "Proliferative DR",
    recommendation: "Proliferative DR detected. Immediate treatment required.",
    barColor: "from-red-600 to-red-400",
  },
};

function PredictionResult({ result }: PredictionResultProps) {
  const config = SEVERITY_CONFIG[result.severity];
  const confidencePercent = Math.round(result.confidence * 100);

  return (
    <div className="space-y-4">
      {/* Main Result */}
      <div className={`rounded-2xl border ${config.border} ${config.bg} p-6`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`h-3 w-3 rounded-full ${config.dot}`} />
            <div>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-medium">Diagnosis</p>
              <h3 className={`text-xl font-bold ${config.color} mt-0.5`}>
                {config.title}
              </h3>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-medium">Confidence</p>
            <p className={`text-2xl font-bold font-mono ${config.color} mt-0.5`}>
              {confidencePercent}
              <span className="text-sm">%</span>
            </p>
          </div>
        </div>

        {/* Confidence Bar */}
        <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${config.barColor}`}
            style={{
              width: `${confidencePercent}%`,
              animation: 'progress-bar 1s ease-out',
            }}
          />
        </div>

        {/* Recommendation */}
        <div className="mt-4 rounded-xl bg-zinc-900/60 border border-zinc-800/60 p-3.5">
          <p className="text-xs text-zinc-500 font-medium mb-1">Recommendation</p>
          <p className="text-sm text-zinc-300">{config.recommendation}</p>
        </div>
      </div>

      {/* Probability Distribution */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
        <h4 className="text-xs uppercase tracking-widest text-zinc-500 font-medium mb-5">
          Class Probabilities
        </h4>

        <div className="space-y-3">
          {Object.entries(result.all_probabilities).map(([label, prob]) => {
            const probPercent = Math.round(prob * 100);
            const isHighest = prob === Math.max(...Object.values(result.all_probabilities));

            return (
              <div key={label} className="group">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium ${isHighest ? 'text-zinc-200' : 'text-zinc-500'}`}>
                      {label}
                    </span>
                    {isHighest && (
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Predicted
                      </span>
                    )}
                  </div>
                  <span className={`text-xs font-mono font-semibold ${isHighest ? 'text-zinc-200' : 'text-zinc-600'}`}>
                    {probPercent}%
                  </span>
                </div>
                <div className="h-1 rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${
                      isHighest
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                        : 'bg-zinc-700'
                    }`}
                    style={{
                      width: `${Math.max(probPercent, 1)}%`,
                      animation: 'progress-bar 1s ease-out',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Meta Info */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
          <p className="text-[10px] uppercase tracking-widest text-zinc-600 font-medium">Model</p>
          <p className="text-sm font-semibold text-zinc-300 mt-1">EfficientNet-B0</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
          <p className="text-[10px] uppercase tracking-widest text-zinc-600 font-medium">Method</p>
          <p className="text-sm font-semibold text-zinc-300 mt-1">Fundus Analysis</p>
        </div>
      </div>
    </div>
  );
}

export default PredictionResult;
