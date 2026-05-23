type Props = {
  step: number;
};

function ProgressBar({
  step,
}: Props) {

  const progress =
    (step / 8) * 100;

  return (

    <div className="mb-8">

      <div className="mb-2 flex justify-between text-sm text-slate-400">

        <span>
          Step {step} of 8
        </span>

        <span>
          {progress}%
        </span>

      </div>

      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">

        <div
          style={{
            width: `${progress}%`,
          }}
          className="h-full rounded-full bg-cyan-400 transition-all duration-500"
        />

      </div>

    </div>
  );
}

export default ProgressBar;