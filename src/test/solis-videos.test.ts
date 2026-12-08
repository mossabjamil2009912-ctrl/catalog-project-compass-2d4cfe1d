import { describe, expect, it } from "vitest";
import { solisVideos } from "@/lib/solis-videos";

describe("reviewed Solis video associations", () => {
  it("shows each shared video once in the all-products view", () => {
    const videos = solisVideos(null);
    expect(videos).toHaveLength(4);
    expect(new Set(videos.map((v) => v.id)).size).toBe(4);
  });
  it("keeps installation videos under their reviewed capacities", () => {
    expect(solisVideos("5-8K").map((v) => v.id)).toEqual(["solis-install-58", "solis-cloud-setup"]);
    expect(solisVideos("15-20K").map((v) => v.id)).toEqual(["solis-install-1520", "solis-cloud-setup"]);
    expect(solisVideos("30-60K").map((v) => v.id)).toEqual(["solis-install-3050", "solis-cloud-setup"]);
    expect(solisVideos("75-125K").map((v) => v.id)).toEqual(["solis-cloud-setup"]);
  });
  it("filters video cards by the search text", () => {
    expect(solisVideos(null, "S6-EH2P").map((v) => v.id)).toEqual(["solis-install-58"]);
    expect(solisVideos("5-8K", "15–20K")).toEqual([]);
  });
});