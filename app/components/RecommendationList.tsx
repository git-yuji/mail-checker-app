import type { Recommendation } from "@/app/types/dns";
import WarningIcon from "./WarningIcon";

const levelLabels = {
  info: "参考",
  warning: "要確認",
};

export default function RecommendationList({
  recommendations,
}: {
  recommendations: Recommendation[];
}) {
  if (!recommendations.length) return null;

  return (
    <section
      aria-labelledby="recommendations-heading"
      className="mt-3 flex items-start rounded-xl bg-[#fff4df] px-3 py-2 md:mt-4 md:px-7 md:py-3"
    >
      <WarningIcon className="mt-2 mr-3 size-6 shrink-0 text-amber-600 md:mr-6 md:size-9" />
      <div className="min-w-0 flex-1 border-l border-amber-600 pl-3 [overflow-wrap:anywhere] md:pl-6">
        <h3 id="recommendations-heading" className="font-bold md:text-xl">
          次に確認すること
        </h3>
        <ul className="divide-y divide-amber-800/20 text-sm md:text-lg">
          {recommendations.map(({ id, title, description, level }) => (
            <li key={id} className="py-2 first:pt-0 last:pb-0">
              <details>
                <summary className="cursor-pointer rounded-sm marker:text-amber-700 focus-visible:outline-2 focus-visible:outline-brand">
                  {title}
                  {level === "important" && (
                    <span className="ml-2 inline-block font-bold text-red-800">
                      優先対応
                    </span>
                  )}
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-stone-700 md:text-base">
                  {level !== "important" && (
                    <span className="mr-2 font-bold">{levelLabels[level]}</span>
                  )}
                  {description}
                </p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
