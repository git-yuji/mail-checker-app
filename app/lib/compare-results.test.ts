import { describe, expect, it } from "vitest";
import type { DnsCheckResult } from "../types/dns";
import { compareResults, rememberResult } from "./compare-results";

const result: DnsCheckResult = {
  domain: "example.com",
  dkimSelector: "google",
  mx: {
    status: "success",
    reason: "configured",
    message: "",
    records: [{ priority: 10, exchange: "mx.example.com" }],
  },
  spf: {
    status: "warning",
    reason: "multiple",
    message: "",
    records: ["v=spf1 -all", "v=spf1 ~all"],
  },
  dmarc: { status: "warning", reason: "missing", message: "", records: [] },
  dkim: {
    status: "success",
    reason: "configured",
    message: "",
    records: ["v=DKIM1; p=abc"],
  },
};

describe("前回の診断との比較", () => {
  it("別ドメインを挟んでも大文字小文字を区別せず直前の結果を返す", () => {
    const history = new Map<string, DnsCheckResult>();
    const next = { ...result, domain: "EXAMPLE.com" };
    expect(rememberResult(history, result)).toBeUndefined();
    expect(
      rememberResult(history, { ...result, domain: "example.org" }),
    ).toBeUndefined();
    expect(rememberResult(history, next)).toBe(result);
    expect(rememberResult(history, result)).toBe(next);
  });

  it("応答順とMXホストの表記ゆれを無視する", () => {
    const rows = compareResults(result, {
      ...result,
      mx: {
        ...result.mx,
        records: [{ priority: 10, exchange: "MX.example.com." }],
      },
      spf: { ...result.spf, records: [...result.spf.records].reverse() },
      dkimSelector: "Google",
    });
    expect(rows.every((row) => row.kind === "unchanged")).toBe(true);
  });

  it("優先度、削除、追加、同じ判定内の値の変更を検出する", () => {
    const rows = compareResults(result, {
      ...result,
      mx: {
        ...result.mx,
        records: [{ priority: 20, exchange: "mx.example.com" }],
      },
      spf: { ...result.spf, reason: "missing", records: [] },
      dmarc: {
        status: "success",
        reason: "configured",
        message: "",
        records: ["v=DMARC1; p=reject"],
      },
      dkim: { ...result.dkim, records: ["v=DKIM1; p=ABC"] },
    });
    expect(rows.every((row) => row.kind === "changed")).toBe(true);
  });

  it("取得失敗と異なるセレクタは設定変更に含めない", () => {
    const rows = compareResults(
      { ...result, mx: { ...result.mx, reason: "timeout", records: [] } },
      {
        ...result,
        spf: { ...result.spf, reason: "server-error", records: [] },
        dkimSelector: "other",
      },
    );
    expect(rows.map((row) => row.kind)).toEqual([
      "unavailable",
      "unavailable",
      "unchanged",
      "selector",
    ]);
  });
});
