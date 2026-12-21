import * as Astronomy from "astronomy-engine";
import skyData from "@/data/sky.json";

/** [raDeg, decDeg, mag, colourIndex, name?] */
type StarRow = [number, number, number, number, string?];
const STARS = skyData.stars as StarRow[];
const LINES = skyData.lines as { c: string; l: [number, number][][] }[];

const D2R = Math.PI / 180;

export type SkyPoint = { alt: number; az: number };
export type SkyStar = SkyPoint & { mag: number; bv: number; name?: string };
export type SkyBody = SkyPoint & { name: string; mag: number; phase?: number; illum?: number };

/** Equatorial (J2000) → horizontal for an observer at a sidereal time. */
function toHorizon(raDeg: number, decDeg: number, lstDeg: number, latDeg: number): SkyPoint {
  const ha = (lstDeg - raDeg) * D2R;
  const dec = decDeg * D2R;
  const lat = latDeg * D2R;
  const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha);
  const alt = Math.asin(sinAlt);
  const cosAz = (Math.sin(dec) - sinAlt * Math.sin(lat)) / (Math.cos(alt) * Math.cos(lat));
  let az = Math.acos(Math.max(-1, Math.min(1, cosAz)));
  if (Math.sin(ha) > 0) az = 2 * Math.PI - az;
  return { alt: alt / D2R, az: az / D2R };
}

export type SkySnapshot = {
  stars: SkyStar[];
  lines: SkyPoint[][];
  bodies: SkyBody[];
};

/** The whole sky above (lat, lon) at `date`: real stars, constellations, Moon and planets. */
export function skyAt(date: Date, lat: number, lon: number): SkySnapshot {
  const gast = Astronomy.SiderealTime(date); // hours
  const lst = (gast * 15 + lon + 360) % 360;

  const stars: SkyStar[] = STARS.map(([ra, dec, mag, bv, name]) => ({ ...toHorizon(ra, dec, lst, lat), mag, bv, name }));
  const lines: SkyPoint[][] = LINES.flatMap((c) => c.l.map((seg) => seg.map(([ra, dec]) => toHorizon(ra, dec, lst, lat))));

  const observer = new Astronomy.Observer(lat, lon, 10);
  const bodies: SkyBody[] = [];
  const bodyList: [Astronomy.Body, string][] = [
    [Astronomy.Body.Moon, "Moon"],
    [Astronomy.Body.Venus, "Venus"],
    [Astronomy.Body.Mars, "Mars"],
    [Astronomy.Body.Jupiter, "Jupiter"],
    [Astronomy.Body.Saturn, "Saturn"],
  ];
  for (const [body, name] of bodyList) {
    const eq = Astronomy.Equator(body, date, observer, true, true);
    const hor = Astronomy.Horizon(date, observer, eq.ra, eq.dec, "normal");
    const illum = Astronomy.Illumination(body, date);
    bodies.push({
      name,
      alt: hor.altitude,
      az: hor.azimuth,
      mag: illum.mag,
      phase: name === "Moon" ? Astronomy.MoonPhase(date) : undefined,
      illum: name === "Moon" ? illum.phase_fraction : undefined,
    });
  }
  return { stars, lines, bodies };
}

/** Stereographic projection of the sky dome looking straight up (zenith at centre). */
export function project(p: SkyPoint, cx: number, cy: number, radius: number, rotationDeg: number) {
  const zen = (90 - p.alt) * D2R;
  const r = radius * Math.tan(zen / 2); // horizon (zen=90°) → radius
  const a = (p.az + rotationDeg) * D2R;
  // North up, East left (as seen lying on your back looking up)
  return { x: cx - r * Math.sin(a), y: cy - r * Math.cos(a) };
}

/** B−V colour index → star tint */
export function starColor(bv: number) {
  if (bv < 0) return "#b9d4ff";
  if (bv < 0.3) return "#dbe8ff";
  if (bv < 0.6) return "#fff9f0";
  if (bv < 1.0) return "#ffe7c2";
  if (bv < 1.4) return "#ffd2a1";
  return "#ffb98a";
}
