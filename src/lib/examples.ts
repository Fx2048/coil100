import a from "@/assets/obj043.png.asset.json";
import b from "@/assets/obj063.png.asset.json";
import c from "@/assets/obj068.png.asset.json";
import d from "@/assets/obj074.png.asset.json";
import e from "@/assets/obj075.png.asset.json";
import overview from "@/assets/coil100_overview.png.asset.json";
import type { ClassId } from "./experiment";

export const EXAMPLES: Record<ClassId, string> = {
  obj043: a.url,
  obj063: b.url,
  obj068: c.url,
  obj074: d.url,
  obj075: e.url,
};
export const OVERVIEW_URL = overview.url;
