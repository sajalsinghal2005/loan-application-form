type Props = {
  onNext?: () => void;
  onPrev?: () => void;
};

function StepButtons({
  onNext,
  onPrev,
}: Props) {

  return (

    <div className="mt-8 flex justify-between">

      <button
        onClick={onPrev}
        className="rounded-xl bg-slate-700 px-6 py-3 text-lg font-semibold transition hover:scale-105"
      >
        Previous
      </button>

      <button
        onClick={onNext}
        className="rounded-xl bg-cyan-500 px-6 py-3 text-lg font-semibold text-black transition hover:scale-105"
      >
        Next
      </button>

    </div>
  );
}

export default StepButtons;