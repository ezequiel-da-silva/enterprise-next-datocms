import { describe, expect, it } from "vitest";
import { serializeJsonForScript } from "@/lib/security/serialize-json-for-script";

describe("serializeJsonForScript", () => {
  it("escapes </script> so it cannot break out of a script tag", () => {
    const query = "</script><script>alert(1)</script>";
    const serialized = serializeJsonForScript({
      "@context": "https://schema.org",
      "@graph": [{ "@type": "SearchAction", "query-input": query }],
    });

    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");
    expect(serialized).toContain("\\u003cscript>");

    const parsed = JSON.parse(serialized) as {
      "@graph": Array<{ "query-input": string }>;
    };
    expect(parsed["@graph"][0]["query-input"]).toBe(query);
  });

  it("round-trips ordinary payloads without changing meaning", () => {
    const value = { title: "Board < Oxygen", count: 2 };
    expect(JSON.parse(serializeJsonForScript(value))).toEqual(value);
  });
});