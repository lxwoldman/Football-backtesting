import { MatchData, GoalEvent, StrategyConfig, BacktestResult, StrategyMode } from '../types';

/**
 * Estimates Asian Handicap from 1X2 Odds using a more granular probability mapping.
 */
export function inferAsianHandicap(homeOdds: number, drawOdds: number, awayOdds: number): { hdp: number; text: string } {
  if (!homeOdds || !drawOdds || !awayOdds) return { hdp: 0, text: "N/A" };

  // 1. Calculate implied probabilities and remove overround
  const rawP1 = 1 / homeOdds;
  const rawPX = 1 / drawOdds;
  const rawP2 = 1 / awayOdds;
  const overround = rawP1 + rawPX + rawP2;
  
  const p1 = rawP1 / overround;
  const p2 = rawP2 / overround;

  // 2. Probability difference
  const diff = p1 - p2;

  // 3. Granular mapping based on standard betting models
  // These thresholds are derived from historical 1X2 vs AH correlation
  let hdp = 0;
  
  if (diff > 0.75) hdp = -2.25;
  else if (diff > 0.68) hdp = -2.0;
  else if (diff > 0.60) hdp = -1.75;
  else if (diff > 0.52) hdp = -1.5;
  else if (diff > 0.44) hdp = -1.25;
  else if (diff > 0.35) hdp = -1.0;
  else if (diff > 0.25) hdp = -0.75;
  else if (diff > 0.15) hdp = -0.5;
  else if (diff > 0.05) hdp = -0.25;
  else if (diff < -0.75) hdp = 2.25;
  else if (diff < -0.68) hdp = 2.0;
  else if (diff < -0.60) hdp = 1.75;
  else if (diff < -0.52) hdp = 1.5;
  else if (diff < -0.44) hdp = 1.25;
  else if (diff < -0.35) hdp = 1.0;
  else if (diff < -0.25) hdp = 0.75;
  else if (diff < -0.15) hdp = 0.5;
  else if (diff < -0.05) hdp = 0.25;
  else hdp = 0;

  const text = hdp < 0 ? `Home ${hdp}` : hdp > 0 ? `Away -${hdp}` : "0 (Even)";
  return { hdp, text };
}

/**
 * Parses goal timings string like "37,90'4,49,88"
 * Correctly handles added time like 90'4 = 94, 45+2 = 47
 */
export function parseGoalTimings(timings: any, team: 'home' | 'away'): GoalEvent[] {
  if (!timings || timings.toString().trim() === "" || timings === "N/A") return [];
  return timings.toString().split(',').map((t: string) => {
    const s = t.trim();
    // Handle 90'4 or 90+4
    const match = s.match(/(\d+)['\+](\d+)/);
    if (match) {
      return {
        minute: parseInt(match[1], 10) + parseInt(match[2], 10),
        team
      };
    }
    // Handle standard 37' or 37
    const clean = s.replace(/'/g, '');
    return {
      minute: parseInt(clean, 10),
      team
    };
  }).filter((e: any) => !isNaN(e.minute));
}

/**
 * Gets the score at a specific minute
 */
export function getScoreAtMinute(match: MatchData, minute: number): { home: number; away: number } {
  const homeGoals = parseGoalTimings(match.home_team_goal_timings, 'home');
  const awayGoals = parseGoalTimings(match.away_team_goal_timings, 'away');

  const homeAtMin = homeGoals.filter(g => g.minute <= minute).length;
  const awayAtMin = awayGoals.filter(g => g.minute <= minute).length;

  return { home: homeAtMin, away: awayAtMin };
}

/**
 * Finds the minute when the team first reached the current deficit
 */
export function getTrailingStartTime(
  match: MatchData,
  atMinute: number,
  isHomeStrong: boolean,
  requiredDeficit: number,
  resetOnFavoriteGoal: boolean = false
): number {
  const currentScore = getScoreAtMinute(match, atMinute);
  const currentDeficit = isHomeStrong ? (currentScore.away - currentScore.home) : (currentScore.home - currentScore.away);
  
  if (currentDeficit < requiredDeficit) return atMinute;

  let startTime = atMinute;
  let nextFavoriteScore = isHomeStrong ? currentScore.home : currentScore.away;

  for (let m = atMinute - 1; m >= 0; m--) {
    const score = getScoreAtMinute(match, m);
    const deficit = isHomeStrong ? (score.away - score.home) : (score.home - score.away);
    const favoriteScore = isHomeStrong ? score.home : score.away;
    if (deficit >= requiredDeficit) {
      if (resetOnFavoriteGoal && favoriteScore < nextFavoriteScore) {
        break;
      }
      startTime = m;
      nextFavoriteScore = favoriteScore;
    } else {
      break;
    }
  }
  return startTime;
}

type PinnacleOddsRow = {
  minute: number;
  score: string;
  line: string;
  home_or_over_value: number | null;
  away_or_under_value: number | null;
  sealed?: boolean;
};

const ASIAN_LINE_MAP: Array<[string, number]> = [
  ['平手', 0],
  ['平手/半球', 0.25],
  ['半球', 0.5],
  ['半球/一球', 0.75],
  ['一球', 1],
  ['一球/球半', 1.25],
  ['球半', 1.5],
  ['球半/两球', 1.75],
  ['两球', 2],
  ['两球/两球半', 2.25],
  ['两球半', 2.5],
  ['两球半/三球', 2.75],
  ['三球', 3],
];

function parseScoreText(score: string): { home: number; away: number } | null {
  const match = score.match(/(\d+)\s*-\s*(\d+)/);
  if (!match) return null;
  return { home: Number(match[1]), away: Number(match[2]) };
}

function normalizeOddsRows(rows: Array<unknown> | undefined): PinnacleOddsRow[] {
  if (!rows?.length) return [];
  return [...rows]
    .map((row) => {
      if (Array.isArray(row)) {
        return {
          minute: Number(row[0]),
          score: String(row[1] ?? '').trim(),
          line: String(row[2] ?? '').trim(),
          home_or_over_value: row[3] === null || row[3] === undefined ? null : Number(row[3]),
          away_or_under_value: row[4] === null || row[4] === undefined ? null : Number(row[4]),
          sealed: Boolean(row[5]),
        };
      }
      const record = row as Record<string, unknown>;
      return {
        minute: Number(record.minute),
        score: String(record.score ?? '').trim(),
        line: String(record.line ?? '').trim(),
        home_or_over_value: record.home_or_over_value === null || record.home_or_over_value === undefined ? null : Number(record.home_or_over_value),
        away_or_under_value: record.away_or_under_value === null || record.away_or_under_value === undefined ? null : Number(record.away_or_under_value),
        sealed: Boolean(record.sealed),
      };
    })
    .filter((row) => Number.isFinite(row.minute) && row.minute >= 0 && row.score && row.line)
    .reverse();
}

export function parseAsianLineToHdpValue(line?: string | null): number | null {
  if (!line) return null;
  const trimmed = line.trim();
  if (!trimmed || trimmed === '封') return null;

  const isReceive = trimmed.startsWith('受让');
  const clean = trimmed.replace(/^受让/, '');
  const mapped = ASIAN_LINE_MAP.find(([label]) => label === clean);
  if (!mapped) return null;
  return isReceive ? mapped[1] : -mapped[1];
}

function getReferenceHdpValue(match: MatchData, config: StrategyConfig): number {
  const preferredLine = config.asianReference === 'closing' ? match.closing_asian_line : match.opening_asian_line;
  const preferredValue = parseAsianLineToHdpValue(preferredLine);
  if (preferredValue !== null) {
    return preferredValue;
  }

  const fallbackLine = config.asianReference === 'closing' ? match.opening_asian_line : match.closing_asian_line;
  const fallbackValue = parseAsianLineToHdpValue(fallbackLine);
  if (fallbackValue !== null) {
    return fallbackValue;
  }

  if (typeof match.inferred_hdp === 'number' && Number.isFinite(match.inferred_hdp)) {
    return match.inferred_hdp;
  }
  return 0;
}

function buildGoalMinutes(match: MatchData): number[] {
  const homeGoals = parseGoalTimings(match.home_team_goal_timings, 'home');
  const awayGoals = parseGoalTimings(match.away_team_goal_timings, 'away');
  return [...homeGoals, ...awayGoals]
    .map((goal) => goal.minute)
    .filter((minute) => Number.isFinite(minute))
    .sort((a, b) => a - b);
}

function getScoreAtRow(row: PinnacleOddsRow): { home: number; away: number } | null {
  return parseScoreText(row.score);
}

function getKillshotLine(score: { home: number; away: number }): string {
  return (score.home + score.away + 0.5).toFixed(1);
}

function normalizeLineValue(line: string): string {
  const num = Number(line);
  if (Number.isFinite(num)) return num.toFixed(1);
  return line.trim();
}

function parseOverUnderLineValue(line?: string | null): number | null {
  if (!line) return null;
  const trimmed = line.trim();
  if (!trimmed || trimmed === '封') return null;
  const direct = Number(trimmed);
  if (Number.isFinite(direct)) return direct;

  const parts = trimmed.split('/').map((part) => Number(part.trim()));
  if (parts.length === 2 && parts.every((part) => Number.isFinite(part))) {
    return (parts[0] + parts[1]) / 2;
  }
  return null;
}

function getLeadingStartTime(
  match: MatchData,
  atMinute: number,
  isHomeStrong: boolean,
  maxLeadGoals: number,
): number {
  const currentScore = getScoreAtMinute(match, atMinute);
  const currentLead = isHomeStrong ? (currentScore.home - currentScore.away) : (currentScore.away - currentScore.home);
  if (currentLead <= 0 || currentLead > maxLeadGoals) return atMinute;

  let startTime = atMinute;

  for (let m = atMinute - 1; m >= 0; m--) {
    const score = getScoreAtMinute(match, m);
    const lead = isHomeStrong ? (score.home - score.away) : (score.away - score.home);
    if (lead > 0 && lead <= maxLeadGoals) {
      startTime = m;
    } else {
      break;
    }
  }

  return startTime;
}

type StrategyComputation = Omit<BacktestResult, 'match' | 'finalScore'>;

function buildEmptyResult(strategyType: StrategyMode): StrategyComputation {
  return {
    strategyType,
    isTriggered: false,
    isWin: false,
    triggerTime: 0,
    qualifyTime: 0,
    scoreAtTrigger: { home: 0, away: 0 },
    trailingDuration: 0,
    lateGoalTime: undefined,
    entryOdds: undefined,
    targetLine: undefined,
  };
}

function computeStrategyBacktest(
  match: MatchData,
  config: StrategyConfig,
  strategyType: StrategyMode,
): StrategyComputation {
  const emptyResult = buildEmptyResult(strategyType);
  const openingHdp = getReferenceHdpValue(match, config);
  const isHomeStrong = openingHdp < 0;
  const absHdp = Math.abs(openingHdp);
  const hdpKey = absHdp.toString();
  const hdpSetting = config.hdpMatrix[hdpKey] || config.hdpMatrix[absHdp.toFixed(2)] || config.hdpMatrix['0'];

  if (!hdpSetting || !hdpSetting.enabled || !match.pinnacle_overunder_rows?.length) {
    return emptyResult;
  }

  let redCardPass = true;
  if (config.requireRedCardForOpponent) {
    const opponentRedCards = isHomeStrong ? match.away_team_red_cards : match.home_team_red_cards;
    if (opponentRedCards === 0) redCardPass = false;
  }
  if (!redCardPass) return emptyResult;

  const oddsRows = normalizeOddsRows(match.pinnacle_overunder_rows);
  const minOdds = config.entryOddsRange?.[0] ?? 0.75;
  const maxOdds = config.entryOddsRange?.[1] ?? 1.2;
  const goalMinutes = buildGoalMinutes(match);
  const maxMinute = Math.max(120, ...goalMinutes, ...oddsRows.map((row) => row.minute));
  const maxLeadGoals = Math.max(1, config.leadingMaxGoals ?? 1);
  const openingOuValue = parseOverUnderLineValue(match.opening_ou_line);
  const openingOuOverOdds = Number.isFinite(match.opening_ou_over_odds) ? match.opening_ou_over_odds : undefined;

  let isTriggered = false;
  let qualifyTime = 0;
  let entryTime = 0;
  let scoreAtTrigger = { home: 0, away: 0 };
  let trailingDuration = 0;
  let entryOdds: number | undefined;
  let targetLine: string | undefined;

  let activeMonitor:
    | {
        qualifyTime: number;
        qualifyScore: { home: number; away: number };
        trailingDuration: number;
        targetLine: string;
      }
    | null = null;

  for (let minute = 0; minute <= maxMinute; minute++) {
    const scoreAtMinute = getScoreAtMinute(match, minute);
    const favoriteScore = isHomeStrong ? scoreAtMinute.home : scoreAtMinute.away;
    const underdogScore = isHomeStrong ? scoreAtMinute.away : scoreAtMinute.home;
    const deficit = underdogScore - favoriteScore;
    const lead = favoriteScore - underdogScore;

    let scorePass = false;
    let statePass = false;
    let duration = 0;

    if (strategyType === 'trailing') {
      scorePass = hdpSetting.allowFavoriteToScore || favoriteScore === 0;
      statePass = deficit >= hdpSetting.trailingGoals;
      if (scorePass && statePass) {
        const startTime = getTrailingStartTime(
          match,
          minute,
          isHomeStrong,
          hdpSetting.trailingGoals,
          config.resetTrailingDurationOnFavoriteGoal,
        );
        duration = minute - startTime;
      }
    } else {
      scorePass = true;
      statePass = lead > 0 && lead <= maxLeadGoals;
      if (scorePass && statePass) {
        const startTime = getLeadingStartTime(match, minute, isHomeStrong, maxLeadGoals);
        duration = minute - startTime;
      }
    }

    const durationPass = !config.trailingDurationRange ||
      (duration >= config.trailingDurationRange[0] && duration <= config.trailingDurationRange[1]);
    const nowQualifies = scorePass && statePass && durationPass;

    if (activeMonitor) {
      const monitorScoreChanged =
        scoreAtMinute.home !== activeMonitor.qualifyScore.home ||
        scoreAtMinute.away !== activeMonitor.qualifyScore.away;
      if (monitorScoreChanged) {
        activeMonitor = null;
      }
    }

    if (!activeMonitor && nowQualifies) {
      activeMonitor = {
        qualifyTime: minute,
        qualifyScore: scoreAtMinute,
        trailingDuration: duration,
        targetLine: getKillshotLine(scoreAtMinute),
      };
    }

    if (!activeMonitor) continue;

    const rowsAtMinute = oddsRows.filter((row) => row.minute === minute);
    for (const row of rowsAtMinute) {
      const rowScore = getScoreAtRow(row);
      if (!rowScore) continue;
      if (
        rowScore.home !== activeMonitor.qualifyScore.home ||
        rowScore.away !== activeMonitor.qualifyScore.away
      ) {
        continue;
      }

      if (row.sealed) continue;
      if (normalizeLineValue(row.line) !== activeMonitor.targetLine) continue;
      const overOdds = row.home_or_over_value;
      if (!Number.isFinite(overOdds ?? NaN)) continue;
      if ((overOdds as number) < minOdds || (overOdds as number) > maxOdds) continue;

      const zeroZeroFilter = config.zeroZeroFilter;
      const isZeroZeroEntry =
        activeMonitor.qualifyScore.home === 0 &&
        activeMonitor.qualifyScore.away === 0;
      if (zeroZeroFilter?.enabled && isZeroZeroEntry) {
        const [minuteMin, minuteMax] = zeroZeroFilter.entryMinuteRange;
        if (row.minute < minuteMin || row.minute > minuteMax) continue;
        if (
          Number.isFinite(zeroZeroFilter.minOpeningOu) &&
          Number.isFinite(openingOuValue ?? NaN) &&
          (openingOuValue as number) < (zeroZeroFilter.minOpeningOu as number)
        ) {
          continue;
        }
        if (
          Number.isFinite(zeroZeroFilter.maxAllowedDropFromOpen) &&
          Number.isFinite(openingOuOverOdds ?? NaN)
        ) {
          const oddsDelta = (overOdds as number) - (openingOuOverOdds as number);
          if (oddsDelta <= -Math.abs(zeroZeroFilter.maxAllowedDropFromOpen as number)) {
            continue;
          }
        }
      }

      isTriggered = true;
      qualifyTime = activeMonitor.qualifyTime;
      entryTime = row.minute;
      scoreAtTrigger = activeMonitor.qualifyScore;
      trailingDuration = activeMonitor.trailingDuration;
      targetLine = activeMonitor.targetLine;
      entryOdds = overOdds as number;
      break;
    }

    if (isTriggered) break;
  }

  let isWin = false;
  let lateGoalTime: number | undefined;

  if (isTriggered) {
    const homeGoals = parseGoalTimings(match.home_team_goal_timings, 'home');
    const awayGoals = parseGoalTimings(match.away_team_goal_timings, 'away');
    const allGoals = [...homeGoals, ...awayGoals].sort((a, b) => a.minute - b.minute);
    const lateGoal = allGoals.find((goal) => goal.minute > entryTime);
    lateGoalTime = lateGoal?.minute;

    const finalScoreTuple = [match.home_team_goal_count, match.away_team_goal_count] as [number, number];
    const entryScoreTuple: [number, number] = [scoreAtTrigger.home, scoreAtTrigger.away];
    const finalTotalIncreased =
      finalScoreTuple[0] + finalScoreTuple[1] > entryScoreTuple[0] + entryScoreTuple[1];
    isWin = Boolean(lateGoal) || finalTotalIncreased;
  }

  return {
    strategyType,
    isTriggered,
    isWin,
    triggerTime: isTriggered ? entryTime : 0,
    qualifyTime: isTriggered ? qualifyTime : 0,
    scoreAtTrigger,
    trailingDuration,
    lateGoalTime,
    entryOdds,
    targetLine,
  };
}

/**
 * Runs backtest for a single match based on strategy config
 */
export function runBacktest(match: MatchData, config: StrategyConfig): BacktestResult {
  const enabledModes: StrategyMode[] = [];
  if (config.enableTrailingStrategy !== false) enabledModes.push('trailing');
  if (config.enableLeadingStrategy) enabledModes.push('leading');
  if (enabledModes.length === 0) enabledModes.push('trailing');

  const strategyResults = enabledModes.map((mode) => computeStrategyBacktest(match, config, mode));
  const triggeredResults = strategyResults.filter((result) => result.isTriggered);

  let selected = strategyResults[0];
  if (triggeredResults.length === 1) {
    selected = triggeredResults[0];
  } else if (triggeredResults.length > 1) {
    selected = [...triggeredResults].sort((a, b) => {
      if (a.triggerTime !== b.triggerTime) return a.triggerTime - b.triggerTime;
      if (a.qualifyTime !== b.qualifyTime) return a.qualifyTime - b.qualifyTime;
      return a.strategyType === 'trailing' ? -1 : 1;
    })[0];
  }

  return {
    match,
    ...selected,
    finalScore: { home: match.home_team_goal_count, away: match.away_team_goal_count },
  };
}
