import { compareResults, formatRecord } from "@/app/lib/compare-results";
import { statusLabels } from "@/app/lib/format-result";
import type { DnsCheckResult, MxRecord, RecordCheck } from "@/app/types/dns";

type Props = {
  previous?: DnsCheckResult;
  current: DnsCheckResult;
};

export default function ResultComparison({ previous, current }: Props) {
  if (!previous) {
    return (
      <p className="mt-2 text-sm text-neutral-600">
        このページを再読み込みせずに同じドメインを再診断すると、今回の結果と比較できます。
      </p>
    );
  }

  const rows = compareResults(previous, current);
  const changes = rows.filter((row) => row.kind === "changed");
  const unchanged = rows.filter((row) => row.kind === "unchanged");
  const unavailable = rows.filter((row) => row.kind === "unavailable");
  const selectorChanged = rows.some((row) => row.kind === "selector");

  return (
    <section className="mt-4 space-y-2 rounded-xl border border-brand/15 bg-white p-4 text-sm [overflow-wrap:anywhere] md:p-5 md:text-base">
      <h3 className="flex flex-wrap items-center gap-2 text-lg font-bold text-brand">
        前回との比較
        <span className="rounded-full bg-brand/10 px-3 py-1 text-sm">
          {changes.length > 0
            ? `${changes.length}項目に変更あり`
            : unchanged.length > 0
              ? unchanged.length === rows.length
                ? "変更なし"
                : "比較できた項目に変更なし"
              : "比較できません"}
        </span>
      </h3>
      {changes.map(({ key, before, after }) => (
        <details
          key={key}
          open={key !== "dkim"}
          className="border-t border-neutral-200 py-2"
        >
          <summary className="cursor-pointer font-bold focus-visible:outline-brand">
            {key.toUpperCase()}　
            {before.status === after.status
              ? "設定内容が変わりました"
              : `${statusLabels[before.status]} → ${statusLabels[after.status]}`}
          </summary>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <RecordValues label="前回" check={before} />
            <RecordValues label="今回" check={after} />
          </div>
        </details>
      ))}
      {unchanged.length > 0 && unchanged.length < rows.length && (
        <p className="text-neutral-600">
          変更なし：{unchanged.map(({ key }) => key.toUpperCase()).join("、")}
        </p>
      )}
      {unavailable.length > 0 && (
        <p className="text-neutral-600">
          {unavailable.map(({ key }) => key.toUpperCase()).join("、")}
          ：前回または今回のDNS取得に失敗したため比較できません。
        </p>
      )}
      {selectorChanged && (
        <p className="text-neutral-600">
          DKIM：セレクタが異なるため比較できません（{previous.dkimSelector} →{" "}
          {current.dkimSelector}）。
        </p>
      )}
    </section>
  );
}

function RecordValues({
  label,
  check,
}: {
  label: string;
  check: RecordCheck<(string | MxRecord)[]>;
}) {
  return (
    <div className="min-w-0 space-y-1 rounded-lg bg-neutral-100 p-3 text-sm">
      <p className="font-bold">{label}</p>
      {check.status !== "success" && <p>{check.message}</p>}
      {check.records.map((record, index) => (
        <p key={index} className="font-mono whitespace-pre-wrap">
          {formatRecord(record)}
        </p>
      ))}
    </div>
  );
}
