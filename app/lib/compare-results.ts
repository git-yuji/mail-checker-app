import type { CheckReason, DnsCheckResult, MxRecord } from "../types/dns";

const keys = ["mx", "spf", "dmarc", "dkim"] as const;

export function isUnavailable(reason: CheckReason) {
  return [
    "timeout",
    "server-error",
    "lookup-failed",
    "domain-not-found",
  ].includes(reason);
}

export function formatRecord(record: string | MxRecord): string {
  if (typeof record === "string") return record;

  // Null MX のルート名はリゾルバーによって空文字で返る。
  const exchange =
    record.priority === 0 && record.exchange === "" ? "." : record.exchange;
  return `優先度 ${record.priority}：${exchange}`;
}

function recordKey(record: string | MxRecord) {
  if (typeof record === "string") return record;
  const host = record.exchange.toLowerCase().replace(/\.$/, "");
  return `${record.priority}:${host}`;
}

export function compareResults(
  previous: DnsCheckResult,
  current: DnsCheckResult,
) {
  return keys.map((key) => {
    const before = previous[key];
    const after = current[key];
    if (
      key === "dkim" &&
      previous.dkimSelector.toLowerCase() !== current.dkimSelector.toLowerCase()
    ) {
      return { key, kind: "selector" } as const;
    }
    if (isUnavailable(before.reason) || isUnavailable(after.reason)) {
      return { key, kind: "unavailable" } as const;
    }

    const oldKeys = before.records.map(recordKey).sort();
    const newKeys = after.records.map(recordKey).sort();
    const changed =
      before.status !== after.status ||
      before.reason !== after.reason ||
      oldKeys.length !== newKeys.length ||
      oldKeys.some((value, i) => value !== newKeys[i]);
    if (!changed) return { key, kind: "unchanged" } as const;
    return { key, kind: "changed", before, after } as const;
  });
}

export function rememberResult(
  history: Map<string, DnsCheckResult>,
  current: DnsCheckResult,
) {
  const domain = current.domain.toLowerCase();
  const previous = history.get(domain);
  history.set(domain, current);
  return previous;
}
