import { useAppStore } from '../store/appStore';
import { TRAINING_TIPS } from '@couch-to-mcg/core';

export default function TipCard() {
  const { tipIndex, rotateTip } = useAppStore();
  const tip = TRAINING_TIPS[tipIndex];

  return (
    <div
      className="card cursor-pointer card-hover bg-gradient-to-br from-amber-50 to-emerald-50 border-amber-100"
      onClick={rotateTip}
    >
      <div className="flex items-start gap-3">
        <span className="text-xl flex-shrink-0 mt-0.5">
          {tip.category === 'motivation' ? '💪' :
           tip.category === 'nutrition' ? '🍎' :
           tip.category === 'recovery' ? '🧘' :
           tip.category === 'technique' ? '🎯' : '🏁'}
        </span>
        <div className="flex-1">
          <p className="text-sm text-slate-700 leading-relaxed">{tip.text}</p>
          <p className="text-xs text-slate-400 mt-2 capitalize">Tap for another tip</p>
        </div>
      </div>
    </div>
  );
}
