import Papa from 'papaparse';
import { MatchData } from '../types';
import { inferAsianHandicap, parseAsianLineToHdpValue } from './footballService';
import {
  getLeagueCatalogEntry,
  inferLeagueCatalogEntryFromName,
  findLeagueCatalogSlugByName,
  normalizeLeagueCatalogSlug,
} from '../leagueCatalog';

type ParsedImportMetadata = {
  leagueSlug: string;
  season: string;
  isRecognized: boolean;
};

type CompactOddsRow = [
  number,
  string,
  string,
  number | null,
  number | null,
  boolean,
];

function normalizeLeagueSlug(raw: string): string {
  const normalized = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_\s]+/g, '-')
    .replace(/[^a-zA-Z0-9-\u4e00-\u9fa5]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return normalizeLeagueCatalogSlug(normalized || raw.trim());
}

function formatUnixDate(dateUnix: number): string {
  if (!dateUnix || Number.isNaN(dateUnix)) return '';
  const date = new Date(dateUnix * 1000);
  const month = date.toLocaleString('en-US', { month: 'short' });
  const day = date.getDate();
  const year = date.getFullYear();
  const time = date.toLocaleString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).replace(/\s/g, '').toUpperCase();
  return `${month} ${day} ${year} - ${time}`;
}

function stringifyGoalTimings(value: unknown): string {
  if (Array.isArray(value)) {
    return value
      .map(item => String(item).trim())
      .filter(Boolean)
      .join(',');
  }
  if (value === null || value === undefined) return '';
  return String(value);
}

function toNumber(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : 0;
}

function toOptionalNumber(value: unknown): number | undefined {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : undefined;
}

function isCompactGoalEventType(eventType: unknown): boolean {
  const normalized = String(eventType ?? '').trim();
  if (!normalized) return false;
  if (normalized === '入球' || normalized === '乌龙') return true;
  if (normalized === '点球') return true;
  if (normalized.includes('点球') && !normalized.includes('射失') && !normalized.includes('罚失')) return true;
  if (normalized.includes('VAR')) return false;
  if (normalized.includes('无效') || normalized.includes('取消')) return false;
  if (normalized.includes('射失') || normalized.includes('罚失')) return false;
  return false;
}

function parseCompactGoalMinute(event: unknown, side: 'home' | 'away'): string | null {
  if (Array.isArray(event)) {
    const minute = event[0];
    const eventSide = String(event[1] ?? '').trim();
    const eventType = event[2];
    if (eventSide !== side) return null;
    if (!isCompactGoalEventType(eventType)) return null;
    const text = String(minute ?? '').trim();
    return text || null;
  }
  if (!event || typeof event !== 'object') return null;
  const record = event as Record<string, unknown>;
  if (String(record.side ?? '').trim() !== side) return null;
  if (!isCompactGoalEventType(record.event_type)) return null;
  const text = String(record.minute ?? '').trim();
  return text || null;
}

function stringifyGoalTimingsFromTitanEvents(events: unknown, side: 'home' | 'away'): string {
  if (!Array.isArray(events)) return '';
  return events
    .map((event) => parseCompactGoalMinute(event, side))
    .filter((minute): minute is string => Boolean(minute))
    .join(',');
}

function compactOddsRow(row: unknown): CompactOddsRow | null {
  if (Array.isArray(row)) {
    const minute = Number(row[0]);
    const score = String(row[1] ?? '').trim();
    const line = String(row[2] ?? '').trim();
    if (!Number.isFinite(minute) || !score || !line) return null;
    return [
      minute,
      score,
      line,
      row[3] === null || row[3] === undefined ? null : Number(row[3]),
      row[4] === null || row[4] === undefined ? null : Number(row[4]),
      Boolean(row[5]),
    ];
  }

  if (!row || typeof row !== 'object') return null;

  const record = row as Record<string, unknown>;
  const minute = Number(record.minute);
  const score = String(record.score ?? '').trim();
  const line = String(record.line ?? '').trim();
  if (!Number.isFinite(minute) || !score || !line) return null;

  const homeOrOverValue = record.home_or_over_value ?? record.home_or_over_odds ?? record.over_odds ?? null;
  const awayOrUnderValue = record.away_or_under_value ?? record.away_or_under_odds ?? record.under_odds ?? null;

  return [
    minute,
    score,
    line,
    homeOrOverValue === null || homeOrOverValue === undefined ? null : Number(homeOrOverValue),
    awayOrUnderValue === null || awayOrUnderValue === undefined ? null : Number(awayOrUnderValue),
    Boolean(record.sealed),
  ];
}

function parseCompactOddsRows(rows: unknown): Array<unknown> {
  if (!Array.isArray(rows) || rows.length === 0) return [];

  const compacted: CompactOddsRow[] = [];
  let previousKey = '';

  for (const row of rows) {
    const compact = compactOddsRow(row);
    if (!compact) continue;

    const currentKey = compact.join('|');
    if (currentKey === previousKey) continue;
    previousKey = currentKey;
    compacted.push(compact);
  }

  return compacted;
}

function normalizeSeasonLabel(startYear: string, endYear?: string): string {
  if (!endYear || startYear === endYear) {
    return startYear;
  }
  return `${startYear}/${endYear}`;
}

export function deriveSeasonBucketFromTimestamp(timestamp: number, fallbackSeason?: string): string {
  if (Number.isFinite(timestamp) && timestamp > 0) {
    const date = new Date(timestamp * 1000);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    if (month >= 7) {
      return `${year}/${year + 1}`;
    }
    return `${year - 1}/${year}`;
  }

  if (fallbackSeason) {
    const rangeMatch = fallbackSeason.match(/^(\d{4})\/(\d{4})$/);
    if (rangeMatch) return `${rangeMatch[1]}/${rangeMatch[2]}`;
    const singleYearMatch = fallbackSeason.match(/^(\d{4})$/);
    if (singleYearMatch) {
      const year = Number(singleYearMatch[1]);
      return `${year}/${year + 1}`;
    }
  }

  return 'Unknown Season';
}

export function seasonSortValue(season?: string): number {
  if (!season) return 0;
  const rangeMatch = season.match(/^(\d{4})\/(\d{4})$/);
  if (rangeMatch) return Number(`${rangeMatch[1]}${rangeMatch[2]}`);
  const singleYearMatch = season.match(/^(\d{4})$/);
  if (singleYearMatch) return Number(`${singleYearMatch[1]}${singleYearMatch[1]}`);
  return 0;
}

function parseImportMetadata(filename: string): ParsedImportMetadata {
  const baseName = filename.replace(/\.(csv|json)$/i, '');

  let leagueRaw = 'unknown-league';
  let season = 'Unknown Season';

  const seasonRangeMatch = baseName.match(/^(.*?)-matches-(\d{4})-to-(\d{4})-stats$/i);
  if (seasonRangeMatch) {
    leagueRaw = seasonRangeMatch[1];
    season = normalizeSeasonLabel(seasonRangeMatch[2], seasonRangeMatch[3]);
    return { leagueSlug: normalizeLeagueSlug(leagueRaw), season, isRecognized: true };
  }

  const compactSeasonMatch = baseName.match(/^(.*?)-matches-(\d{4})(\d{4})-stats$/i);
  if (compactSeasonMatch) {
    leagueRaw = compactSeasonMatch[1];
    season = normalizeSeasonLabel(compactSeasonMatch[2], compactSeasonMatch[3]);
    return { leagueSlug: normalizeLeagueSlug(leagueRaw), season, isRecognized: true };
  }

  const singleSeasonMatch = baseName.match(/^(.*?)-matches-(\d{4})-stats$/i);
  if (singleSeasonMatch) {
    leagueRaw = singleSeasonMatch[1];
    season = singleSeasonMatch[2];
    return { leagueSlug: normalizeLeagueSlug(leagueRaw), season, isRecognized: true };
  }

  return { leagueSlug: normalizeLeagueSlug(leagueRaw), season, isRecognized: false };
}

function mapJsonMatchRowToMatchData(
  row: Record<string, unknown>,
  metadata: ParsedImportMetadata
): MatchData {
  const titanGoalEvents = Array.isArray(row.titan_goal_events) ? row.titan_goal_events : [];
  const rawLeagueName = typeof row.league_name_zh === 'string' && row.league_name_zh.trim()
    ? row.league_name_zh
    : typeof row.source_league_name === 'string' && row.source_league_name.trim()
      ? row.source_league_name
      : (typeof row.league === 'string' ? row.league : '');
  const inferredFromName = rawLeagueName ? inferLeagueCatalogEntryFromName(rawLeagueName) : null;
  const explicitLeagueSlug = rawLeagueName
    ? (findLeagueCatalogSlugByName(rawLeagueName) ?? normalizeLeagueSlug(rawLeagueName))
    : (typeof row.league === 'string' && /^[a-z0-9-\u4e00-\u9fa5]+$/i.test(row.league) ? normalizeLeagueSlug(row.league) : metadata.leagueSlug);
  const catalogMeta = getLeagueCatalogEntry(explicitLeagueSlug);
  const leagueMeta = rawLeagueName
    ? (inferredFromName && inferredFromName.countryKey !== 'other' ? inferredFromName : catalogMeta)
    : catalogMeta;
  const oddsHome = toNumber(row.odds_ft_1);
  const oddsDraw = toNumber(row.odds_ft_x);
  const oddsAway = toNumber(row.odds_ft_2);
  const explicitHdp = typeof row.inferred_hdp === 'number' ? row.inferred_hdp : Number(row.inferred_hdp);
  const hdpInfo = Number.isFinite(explicitHdp)
    ? {
      hdp: explicitHdp,
      text: typeof row.inferred_hdp_text === 'string' && row.inferred_hdp_text.trim()
        ? row.inferred_hdp_text
        : (explicitHdp < 0 ? `Home ${explicitHdp}` : explicitHdp > 0 ? `Away -${explicitHdp}` : '0 (Even)'),
    }
    : inferAsianHandicap(oddsHome, oddsDraw, oddsAway);
  const rowTimestamp = toNumber(row.date_unix);
  const derivedSeason = deriveSeasonBucketFromTimestamp(rowTimestamp, metadata.season);
  const eventHomeGoalTimings = stringifyGoalTimingsFromTitanEvents(titanGoalEvents, 'home');
  const eventAwayGoalTimings = stringifyGoalTimingsFromTitanEvents(titanGoalEvents, 'away');
  const homeGoalTimings = eventHomeGoalTimings || stringifyGoalTimings(
    row.home_team_goal_timings ??
    row.homeGoals_timings ??
    row.homeGoals
  );
  const awayGoalTimings = eventAwayGoalTimings || stringifyGoalTimings(
    row.away_team_goal_timings ??
    row.awayGoals_timings ??
    row.awayGoals
  );

  return {
    timestamp: rowTimestamp,
    date_GMT: formatUnixDate(rowTimestamp),
    home_team_name: String(row.home_team ?? row.home_name ?? ''),
    away_team_name: String(row.away_team ?? row.away_name ?? ''),
    home_team_goal_count: toNumber(row.home_team_goal_count ?? row.homeGoalCount),
    away_team_goal_count: toNumber(row.away_team_goal_count ?? row.awayGoalCount),
    home_team_goal_timings: homeGoalTimings,
    away_team_goal_timings: awayGoalTimings,
    odds_ft_home_team_win: oddsHome,
    odds_ft_draw: oddsDraw,
    odds_ft_away_team_win: oddsAway,
    home_team_shots: toNumber(row.team_a_shots),
    away_team_shots: toNumber(row.team_b_shots),
    team_a_xg: toNumber(row.team_a_xg),
    team_b_xg: toNumber(row.team_b_xg),
    home_team_red_cards: toNumber(row.home_team_red_cards ?? row.team_a_red_cards),
    away_team_red_cards: toNumber(row.away_team_red_cards ?? row.team_b_red_cards),
    league: rawLeagueName || (typeof row.league === 'string' && row.league.trim() ? row.league.trim() : explicitLeagueSlug),
    league_name_zh: typeof row.league_name_zh === 'string' && row.league_name_zh.trim()
      ? row.league_name_zh
      : rawLeagueName || undefined,
    country: typeof row.country === 'string' && row.country.trim() && row.country !== 'unknown' && row.country !== 'other'
      ? row.country
      : leagueMeta.countryKey,
    league_level: typeof row.league_level === 'string' && row.league_level.trim() && row.league_level !== 'unknown' && row.league_level !== 'other'
      ? row.league_level
      : leagueMeta.levelKey,
    league_level_key: typeof row.league_level_key === 'string' && row.league_level_key.trim() && row.league_level_key !== 'unknown' && row.league_level_key !== 'other'
      ? row.league_level_key
      : leagueMeta.levelKey,
    source_league_name: (typeof row.source_league_name === 'string' && row.source_league_name.trim())
      ? row.source_league_name
      : rawLeagueName || undefined,
    year: typeof row.year === 'string' || typeof row.year === 'number' ? row.year : derivedSeason,
    season: typeof row.season === 'string' && row.season.trim() ? row.season : derivedSeason,
    titan_match_id: toOptionalNumber(row.titan_match_id),
    has_pinnacle: Boolean(row.has_pinnacle ?? row.has_bookmaker ?? (Array.isArray(row.pinnacle_asian_rows) && row.pinnacle_asian_rows.length) ?? (Array.isArray(row.asian_rows) && row.asian_rows.length)),
    titan_page_date: typeof row.titan_page_date === 'string' ? row.titan_page_date : undefined,
    pinnacle_asian_rows: parseCompactOddsRows(row.pinnacle_asian_rows ?? row.asian_rows),
    pinnacle_overunder_rows: parseCompactOddsRows(row.pinnacle_overunder_rows ?? row.overunder_rows),
    pinnacle_asian_company: ((row.pinnacle_asian_company as Record<string, unknown>) ?? (row.asian_company as Record<string, unknown>)) ?? null,
    pinnacle_overunder_company: ((row.pinnacle_overunder_company as Record<string, unknown>) ?? (row.overunder_company as Record<string, unknown>)) ?? null,
    titan_goal_events: titanGoalEvents,
    opening_asian_line: typeof row.opening_asian_line === 'string' ? row.opening_asian_line : undefined,
    opening_asian_home_odds: toOptionalNumber(row.opening_asian_home_odds),
    opening_asian_away_odds: toOptionalNumber(row.opening_asian_away_odds),
    closing_asian_line: typeof row.closing_asian_line === 'string' ? row.closing_asian_line : undefined,
    closing_asian_home_odds: toOptionalNumber(row.closing_asian_home_odds),
    closing_asian_away_odds: toOptionalNumber(row.closing_asian_away_odds),
    opening_ou_line: typeof row.opening_ou_line === 'string' ? row.opening_ou_line : undefined,
    opening_ou_over_odds: toOptionalNumber(row.opening_ou_over_odds),
    opening_ou_under_odds: toOptionalNumber(row.opening_ou_under_odds),
    closing_ou_line: typeof row.closing_ou_line === 'string' ? row.closing_ou_line : undefined,
    closing_ou_over_odds: toOptionalNumber(row.closing_ou_over_odds),
    closing_ou_under_odds: toOptionalNumber(row.closing_ou_under_odds),
    inferred_hdp: hdpInfo.hdp,
    inferred_hdp_text: hdpInfo.text,
  };
}

function parseTitanMatchTimeToTimestamp(pageDate: string | undefined, matchTime: string | undefined): number {
  if (!pageDate || !matchTime) return 0;
  const page = pageDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const time = matchTime.match(/(\d{1,2})日(\d{1,2}):(\d{2})/);
  if (!page || !time) return 0;

  let year = Number(page[1]);
  let month = Number(page[2]);
  const pageDay = Number(page[3]);
  const targetDay = Number(time[1]);
  const hour = Number(time[2]);
  const minute = Number(time[3]);

  if (targetDay >= 24 && pageDay <= 7) {
    month -= 1;
  } else if (targetDay <= 7 && pageDay >= 24) {
    month += 1;
  }

  if (month <= 0) {
    month += 12;
    year -= 1;
  } else if (month > 12) {
    month -= 12;
    year += 1;
  }

  const iso = `${year}-${String(month).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+08:00`;
  const timestamp = Math.floor(Date.parse(iso) / 1000);
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function parseTitanLeagueSlug(rawLeague: string): string {
  return findLeagueCatalogSlugByName(rawLeague) ?? normalizeLeagueCatalogSlug(rawLeague || 'unknown-league');
}

function mapTitanPinnacleJsonToMatchData(
  payload: Record<string, unknown>,
  filename: string
): MatchData | null {
  const match = (payload.match ?? {}) as Record<string, unknown>;
  if (!match.match_id || !match.home_team || !match.away_team) {
    return null;
  }

  const pageDate = String(payload.page_date ?? payload.titan_page_date ?? '');
  const timestamp = parseTitanMatchTimeToTimestamp(pageDate, String(match.match_time ?? ''));
  const rawLeagueName = String(payload.league_name_zh ?? match.league ?? '').trim();
  const mappedLeagueSlug = rawLeagueName ? findLeagueCatalogSlugByName(rawLeagueName) : null;
  const leagueSlug = mappedLeagueSlug ?? parseTitanLeagueSlug(rawLeagueName || 'unknown-league');
  const inferredFromName = rawLeagueName ? inferLeagueCatalogEntryFromName(rawLeagueName) : null;
  const catalogMeta = getLeagueCatalogEntry(leagueSlug);
  const leagueMeta = rawLeagueName
    ? (inferredFromName && inferredFromName.countryKey !== 'other' ? inferredFromName : catalogMeta)
    : catalogMeta;
  const scoreText = String(match.full_score ?? '');
  const scoreParts = scoreText.split('-').map((part) => Number(part.trim()));
  const homeGoals = Number.isFinite(scoreParts[0]) ? scoreParts[0] : 0;
  const awayGoals = Number.isFinite(scoreParts[1]) ? scoreParts[1] : 0;

  return {
    timestamp,
    date_GMT: timestamp > 0 ? formatUnixDate(timestamp) : String(match.match_time ?? filename),
    home_team_name: String(match.home_team ?? '').replace(/\[[^\]]*\]/g, '').trim(),
    away_team_name: String(match.away_team ?? '').replace(/\[[^\]]*\]/g, '').trim(),
    home_team_goal_count: homeGoals,
    away_team_goal_count: awayGoals,
    home_team_goal_timings: stringifyGoalTimings(
      payload.home_team_goal_timings ??
      payload.homeGoals_timings
    ),
    away_team_goal_timings: stringifyGoalTimings(
      payload.away_team_goal_timings ??
      payload.awayGoals_timings
    ),
    odds_ft_home_team_win: 0,
    odds_ft_draw: 0,
    odds_ft_away_team_win: 0,
    home_team_shots: 0,
    away_team_shots: 0,
    team_a_xg: 0,
    team_b_xg: 0,
    home_team_red_cards: 0,
    away_team_red_cards: 0,
    league: rawLeagueName || leagueSlug,
    league_name_zh: rawLeagueName || undefined,
    country: leagueMeta.countryKey,
    league_level: leagueMeta.levelKey,
    league_level_key: leagueMeta.levelKey,
    source_league_name: rawLeagueName || undefined,
    season: deriveSeasonBucketFromTimestamp(timestamp, undefined),
    year: deriveSeasonBucketFromTimestamp(timestamp, undefined),
    titan_match_id: toNumber(match.match_id),
    has_pinnacle: Boolean(payload.has_pinnacle ?? (Array.isArray(payload.asian_rows) && payload.asian_rows.length)),
    titan_page_date: pageDate || undefined,
    pinnacle_asian_rows: parseCompactOddsRows(payload.asian_rows),
    pinnacle_overunder_rows: parseCompactOddsRows(payload.overunder_rows),
    pinnacle_asian_company: (payload.asian_company as Record<string, unknown>) ?? null,
    pinnacle_overunder_company: (payload.overunder_company as Record<string, unknown>) ?? null,
    titan_goal_events: [],
    opening_asian_line: typeof payload.opening_asian_line === 'string' ? payload.opening_asian_line : undefined,
    opening_asian_home_odds: toOptionalNumber(payload.opening_asian_home_odds),
    opening_asian_away_odds: toOptionalNumber(payload.opening_asian_away_odds),
    closing_asian_line: typeof payload.closing_asian_line === 'string' ? payload.closing_asian_line : undefined,
    closing_asian_home_odds: toOptionalNumber(payload.closing_asian_home_odds),
    closing_asian_away_odds: toOptionalNumber(payload.closing_asian_away_odds),
    opening_ou_line: typeof payload.opening_ou_line === 'string' ? payload.opening_ou_line : undefined,
    opening_ou_over_odds: toOptionalNumber(payload.opening_ou_over_odds),
    opening_ou_under_odds: toOptionalNumber(payload.opening_ou_under_odds),
    closing_ou_line: typeof payload.closing_ou_line === 'string' ? payload.closing_ou_line : undefined,
    closing_ou_over_odds: toOptionalNumber(payload.closing_ou_over_odds),
    closing_ou_under_odds: toOptionalNumber(payload.closing_ou_under_odds),
    inferred_hdp: parseAsianLineToHdpValue(typeof payload.opening_asian_line === 'string' ? payload.opening_asian_line : undefined) ?? 0,
    inferred_hdp_text: typeof payload.opening_asian_line === 'string' ? payload.opening_asian_line : 'Titan/Pinnacle',
  };
}

export function parseMatchesJson(data: string, filename: string): MatchData[] {
  const payload = JSON.parse(data) as unknown;

  if (
    payload &&
    !Array.isArray(payload) &&
    typeof payload === 'object' &&
    (payload as Record<string, unknown>).match &&
    ((payload as Record<string, unknown>).asian_rows || (payload as Record<string, unknown>).overunder_rows)
  ) {
    const titanMatch = mapTitanPinnacleJsonToMatchData(payload as Record<string, unknown>, filename);
    return titanMatch ? [titanMatch] : [];
  }

  const metadata = parseImportMetadata(filename);
  const rows = Array.isArray((payload as Record<string, unknown>)?.data)
    ? (((payload as Record<string, unknown>).data) as Array<Record<string, unknown>>)
    : Array.isArray(payload)
      ? (payload as Array<Record<string, unknown>>)
      : [];
  if (!rows.length) {
    return [];
  }

  return rows.map((row) => mapJsonMatchRowToMatchData(row, metadata));
}

export function parseCsvToMatches(data: string, filename: string): Promise<MatchData[]> {
  const metadata = parseImportMetadata(filename);
  if (!metadata.isRecognized) {
    console.warn(`Skipped unrecognized CSV filename pattern: ${filename}`);
    return Promise.resolve([]);
  }

  return new Promise((resolve, reject) => {
    Papa.parse(data, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const parsed = results.data.map((row: any) => {
            const leagueMeta = getLeagueCatalogEntry(metadata.leagueSlug);
            const hdpInfo = inferAsianHandicap(
              row.odds_ft_home_team_win,
              row.odds_ft_draw,
              row.odds_ft_away_team_win
            );
            return {
              ...row,
              league: metadata.leagueSlug,
              country: leagueMeta.countryKey,
              league_level: leagueMeta.levelKey,
              league_level_key: leagueMeta.levelKey,
              source_season: metadata.season,
              season: deriveSeasonBucketFromTimestamp(
                Number(row.timestamp) || Math.floor((Date.parse(row.date_GMT) || 0) / 1000),
                metadata.season
              ),
              year: deriveSeasonBucketFromTimestamp(
                Number(row.timestamp) || Math.floor((Date.parse(row.date_GMT) || 0) / 1000),
                metadata.season
              ),
              inferred_hdp: hdpInfo.hdp,
              inferred_hdp_text: hdpInfo.text
            } as MatchData;
          });
          resolve(parsed);
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => reject(error)
    });
  });
}
