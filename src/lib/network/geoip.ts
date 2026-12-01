import fs from 'node:fs';
import net from 'node:net';
import maxmind, { type AsnResponse, type CityResponse, type Reader } from 'maxmind';
import { APP_CONFIG } from '@/lib/config';
import type { DeviceClass, IpVersion } from '@/lib/db/types';

export interface NetworkDetectionResult {
  status: 'resolved' | 'local' | 'unavailable';
  ipVersion: IpVersion;
  asn: number | null;
  ispName: string | null;
  countryCode: string | null;
  approxCity: string | null;
}

let cityReaderPromise: Promise<Reader<CityResponse> | null> | null = null;
let asnReaderPromise: Promise<Reader<AsnResponse> | null> | null = null;

async function getCityReader(): Promise<Reader<CityResponse> | null> {
  if (!APP_CONFIG.geoip.cityDbPath) return null;
  if (!cityReaderPromise) {
    cityReaderPromise = (async () => {
      try {
        const stat = fs.statSync(APP_CONFIG.geoip.cityDbPath);
        if (!stat.isFile()) return null;
        return await maxmind.open<CityResponse>(APP_CONFIG.geoip.cityDbPath);
      } catch {
        return null;
      }
    })();
  }
  return cityReaderPromise;
}

async function getAsnReader(): Promise<Reader<AsnResponse> | null> {
  if (!APP_CONFIG.geoip.asnDbPath) return null;
  if (!asnReaderPromise) {
    asnReaderPromise = (async () => {
      try {
        const stat = fs.statSync(APP_CONFIG.geoip.asnDbPath);
        if (!stat.isFile()) return null;
        return await maxmind.open<AsnResponse>(APP_CONFIG.geoip.asnDbPath);
      } catch {
        return null;
      }
    })();
  }
  return asnReaderPromise;
}

export function extractClientIp(headers: Headers): string {
  const cfConnecting = headers.get('cf-connecting-ip')?.trim();
  if (cfConnecting && net.isIP(cfConnecting)) return cfConnecting;

  const xff = headers.get('x-forwarded-for');
  if (xff) {
    const firstHop = xff.split(',')[0]?.trim();
    if (firstHop && net.isIP(firstHop)) return firstHop;
  }

  const realIp = headers.get('x-real-ip')?.trim();
  if (realIp && net.isIP(realIp)) return realIp;

  return '127.0.0.1';
}

export function detectIpVersion(ip: string): IpVersion {
  const normalized = ip.startsWith('::ffff:') ? ip.slice(7) : ip;
  const kind = net.isIP(normalized);
  if (kind === 4) return 'IPv4';
  if (kind === 6) return 'IPv6';
  return 'unknown';
}

export function isPrivateOrLoopbackIp(ip: string): boolean {
  const normalized = ip.startsWith('::ffff:') ? ip.slice(7) : ip;
  if (normalized === '127.0.0.1' || normalized === '::1' || normalized === '0.0.0.0') {
    return true;
  }
  if (net.isIPv4(normalized)) {
    const parts = normalized.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true; // CGNAT
  }
  if (net.isIPv6(normalized)) {
    const lower = normalized.toLowerCase();
    if (lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80:')) {
      return true;
    }
  }
  return false;
}

export function classifyDevice(userAgent: string | null): DeviceClass {
  if (!userAgent) return 'unknown';
  const ua = userAgent.toLowerCase();
  if (/mobile|android|iphone|ipad|ipod/.test(ua)) return 'mobile';
  if (/windows|macintosh|linux|x11/.test(ua)) return 'desktop';
  return 'unknown';
}

export async function resolveNetworkInfo(headers: Headers): Promise<NetworkDetectionResult> {
  const ip = extractClientIp(headers);
  const ipVersion = detectIpVersion(ip);

  if (isPrivateOrLoopbackIp(ip)) {
    return {
      status: 'local',
      ipVersion,
      asn: null,
      ispName: null,
      countryCode: null,
      approxCity: null,
    };
  }

  const [cityReader, asnReader] = await Promise.all([getCityReader(), getAsnReader()]);

  let asn: number | null = null;
  let ispName: string | null = null;
  let countryCode: string | null = null;
  let approxCity: string | null = null;

  if (asnReader) {
    try {
      const asnRes = asnReader.get(ip);
      if (asnRes?.autonomous_system_number) {
        asn = asnRes.autonomous_system_number;
      }
      if (asnRes?.autonomous_system_organization) {
        ispName = asnRes.autonomous_system_organization;
      }
    } catch {
      // Ignore corrupt or unsupported GeoIP lookup errors safely
    }
  }

  if (cityReader) {
    try {
      const cityRes = cityReader.get(ip);
      if (cityRes?.country?.iso_code) {
        countryCode = cityRes.country.iso_code;
      }
      if (cityRes?.city?.names?.en) {
        approxCity = cityRes.city.names.en;
      }
    } catch {
      // Ignore corrupt or unsupported GeoIP lookup errors safely
    }
  }

  // Never trust arbitrary client headers; only read standard edge proxy country if MMDB absent
  if (!countryCode) {
    const edgeCountry = headers.get('cf-ipcountry')?.trim();
    if (edgeCountry && /^[A-Z]{2}$/.test(edgeCountry) && edgeCountry !== 'XX') {
      countryCode = edgeCountry;
    }
  }

  const hasAny = Boolean(asn || ispName || countryCode || approxCity);
  return {
    status: hasAny ? 'resolved' : 'unavailable',
    ipVersion,
    asn,
    ispName,
    countryCode,
    approxCity,
  };
}
