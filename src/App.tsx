import React, { startTransition, useEffect, useMemo, useRef, useState } from 'react';
import Papa from 'papaparse';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { 
  Play, Settings, Filter, TrendingUp, AlertCircle, 
  CheckCircle2, XCircle, Clock, Trophy, Target, Info,
  Upload, Database, BarChart3, ChevronRight, Zap, Languages, Trash2, Download, Save, FolderOpen, Pencil
} from 'lucide-react';
import { MatchData, StrategyConfig, BacktestResult, Language, HdpStrategySetting, StrategyPreset, StrategyMode } from './types';
import { inferAsianHandicap, parseAsianLineToHdpValue, runBacktest } from './services/footballService';
import { cn } from './lib/utils';
import {
  getCountryDisplayName,
  getLeagueCatalogEntry,
  getLeagueDisplayName,
  getLeagueLevelDisplayName,
  inferLeagueCatalogEntryFromName,
  findLeagueCatalogSlugByName,
  normalizeLeagueCatalogSlug,
  type LeagueLevelKey,
} from './leagueCatalog';

const TRANSLATIONS = {
  zh: {
    title: "足球亚盘滚球回测系统",
    upload: "上传 CSV / JSON",
    uploadFolder: "导入文件夹",
    importing: "导入中...",
    run: "执行回测",
    backtest: "回测详情",
    analysis: "价值分析",
    summary: "结果概览",
    winRate: "胜率",
    triggered: "触发场次",
    total: "总比赛数",
    wins: "盈利",
    losses: "亏损",
    netWins: "净胜场次",
    oddsInput: "赔率",
    entryOddsRange: "下注赔率范围",
    minOdds: "最小赔率",
    maxOdds: "最大赔率",
    asianReference: "盘口参考",
    openingRef: "开盘",
    closingRef: "收盘",
    streakWindow: "连胜连亏窗口",
    allWindow: "全部",
    roi: "ROI",
    maxWinStreak: "最大连胜",
    maxLossStreak: "最大连亏",
    config: "策略配置",
    presetTitle: "方案管理",
    presetName: "方案名称",
    presetPlaceholder: "输入方案名称",
    savePreset: "保存新方案",
    updatePreset: "覆盖当前方案",
    deletePreset: "删除方案",
    presetList: "已保存方案",
    newPreset: "新建方案",
    presetSaved: "方案已保存",
    presetUpdated: "方案已更新",
    presetDeleted: "方案已删除",
    addScheme: "添加方案",
    hdpRange: "让球区间",
    trailing: "落后球数",
    redCard: "对手需有红牌",
    noResults: "暂无结果，请上传 CSV 或 matches JSON 并执行回测",
    match: "比赛",
    hdp: "开盘亚盘",
    trigger: "下注点",
    result: "最终比分",
    status: "状态",
    notTriggered: "未触发",
    proTip: "专业建议",
    valueInsights: "亚盘价值数据洞察",
    analysisNeedsRun: "请先导入数据并执行回测，价值分析会基于当前回测结果生成。",
    blacklistTitle: "联赛黑名单",
    blacklistEmpty: "当前未拉黑任何联赛",
    clearBlacklist: "清空黑名单",
    addBlacklist: "拉黑",
    removeBlacklist: "移除",
    blacklistCandidate: "黑名单候选",
    analysisUsesCurrentResults: "基于当前回测结果统计，结构筛选会同步生效。",
    sample: "样本",
    profit: "净收益",
    group: "分组",
    entryScore: "下注比分",
    entryMinuteBucket: "下注分钟区间",
    openingOuBucket: "开盘大小球区间",
    openingAhBucket: "开盘亚盘深浅",
    entryLineBucket: "下注盘口区间",
    entryOddsBucket: "下注赔率区间",
    oddsDeltaBucket: "相对开盘水位变化",
    zeroZeroDimension: "0-0 与非 0-0",
    unknown: "未知",
    active: "激活",
    calculator: "计算器",
    trailingDuration: "落后持续时间 (分)",
    resetOnFavoriteGoal: "强队进球后重新计时",
    allowFavToScore: "允许强队进球 (净胜球差)",
    strategyMode: "策略模式",
    trailingStrategy: "强队落后策略",
    leadingStrategy: "强队领先策略",
    leadingMaxGoals: "强队领先球数上限",
    zeroZeroFilterTitle: "0-0 专属过滤",
    zeroZeroFilterEnabled: "启用 0-0 专属过滤",
    zeroZeroEntryMinuteRange: "0-0 入场分钟范围",
    zeroZeroMinOpeningOu: "0-0 开盘大小球最小值",
    zeroZeroMaxDrop: "0-0 最大允许降水幅度",
    strategyTypeTrailing: "落后",
    strategyTypeLeading: "领先",
    stateDurationLabel: "状态时长",
    calcResult: "推算结果",
    all: "全部",
    country: "国家",
    allCountries: "全部国家",
    league: "联赛",
    allLeagues: "全部联赛",
    leagueLevel: "联赛级别",
    allLeagueLevels: "全部级别",
    allSeasons: "全部赛季",
    openingOu: "开盘大小",
    openingAh: "开盘亚盘",
    qualifyTime: "满足时间",
    entryTime: "下注时间",
    triggeredFilter: "已触发",
    notTriggeredFilter: "未触发",
    export: "导出 CSV",
    lateGoal: "绝杀时间",
    triggerScore: "触发比分",
    trailingDurationLabel: "落后时长"
    ,
    showingRows: "仅展示前"
  },
  en: {
    title: "Football AH Strategy Lab",
    upload: "Upload CSV / JSON",
    uploadFolder: "Import Folder",
    importing: "Importing...",
    run: "Run Backtest",
    backtest: "Backtest Details",
    analysis: "Value Analysis",
    summary: "Results Summary",
    winRate: "Win Rate",
    triggered: "Triggered",
    total: "Total Matches",
    wins: "Wins",
    losses: "Losses",
    netWins: "Net Wins",
    oddsInput: "Odds",
    entryOddsRange: "Entry Odds Range",
    minOdds: "Min Odds",
    maxOdds: "Max Odds",
    asianReference: "AH Reference",
    openingRef: "Opening",
    closingRef: "Closing",
    streakWindow: "Streak Window",
    allWindow: "All",
    roi: "ROI",
    maxWinStreak: "Max Win Streak",
    maxLossStreak: "Max Loss Streak",
    config: "Strategy Config",
    presetTitle: "Preset Manager",
    presetName: "Preset Name",
    presetPlaceholder: "Enter preset name",
    savePreset: "Save New",
    updatePreset: "Update Current",
    deletePreset: "Delete Preset",
    presetList: "Saved Presets",
    newPreset: "New Preset",
    presetSaved: "Preset saved",
    presetUpdated: "Preset updated",
    presetDeleted: "Preset deleted",
    addScheme: "Add Scheme",
    hdpRange: "HDP Range",
    trailing: "Trailing By",
    redCard: "Opponent Red Card",
    noResults: "No results yet. Upload CSV or matches JSON and run backtest.",
    match: "Match",
    hdp: "Opening AH",
    trigger: "Entry",
    result: "Final Score",
    status: "Status",
    notTriggered: "Not Triggered",
    proTip: "Pro Tip",
    valueInsights: "Value Data Insights for AH",
    analysisNeedsRun: "Upload data and run a backtest first. Value analysis is generated from the current run.",
    blacklistTitle: "League Blacklist",
    blacklistEmpty: "No blacklisted leagues",
    clearBlacklist: "Clear Blacklist",
    addBlacklist: "Blacklist",
    removeBlacklist: "Remove",
    blacklistCandidate: "Blacklist Candidates",
    analysisUsesCurrentResults: "Built from the current backtest results. Structural filters also apply here.",
    sample: "Sample",
    profit: "Net Profit",
    group: "Group",
    entryScore: "Entry Score",
    entryMinuteBucket: "Entry Minute Bucket",
    openingOuBucket: "Opening O/U Bucket",
    openingAhBucket: "Opening AH Depth",
    entryLineBucket: "Entry Line Bucket",
    entryOddsBucket: "Entry Odds Bucket",
    oddsDeltaBucket: "Odds Delta vs Open",
    zeroZeroDimension: "0-0 vs Non-0-0",
    unknown: "Unknown",
    active: "Active",
    calculator: "Calc",
    trailingDuration: "Trailing Duration (Min)",
    resetOnFavoriteGoal: "Reset After Favorite Goal",
    allowFavToScore: "Allow Fav to Score (Net Diff)",
    strategyMode: "Strategy Mode",
    trailingStrategy: "Trailing Strategy",
    leadingStrategy: "Leading Strategy",
    leadingMaxGoals: "Max Lead Goals",
    zeroZeroFilterTitle: "0-0 Filters",
    zeroZeroFilterEnabled: "Enable 0-0 Filters",
    zeroZeroEntryMinuteRange: "0-0 Entry Minute Range",
    zeroZeroMinOpeningOu: "0-0 Min Opening O/U",
    zeroZeroMaxDrop: "0-0 Max Allowed Drop",
    strategyTypeTrailing: "Trailing",
    strategyTypeLeading: "Leading",
    stateDurationLabel: "State Duration",
    calcResult: "Inferred Result",
    all: "All",
    country: "Country",
    allCountries: "All Countries",
    league: "League",
    allLeagues: "All Leagues",
    leagueLevel: "League Level",
    allLeagueLevels: "All Levels",
    allSeasons: "All Seasons",
    openingOu: "Opening O/U",
    openingAh: "Opening AH",
    qualifyTime: "Qualify",
    entryTime: "Entry",
    triggeredFilter: "Triggered",
    notTriggeredFilter: "Not Triggered",
    export: "Export CSV",
    lateGoal: "Late Goal",
    triggerScore: "Trigger Score",
    trailingDurationLabel: "Trailing"
    ,
    showingRows: "Showing first"
  }
};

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

function parseCompactOddsRows(rows: unknown): Array<unknown> {
  return Array.isArray(rows) ? rows : [];
}

type ParsedImportMetadata = {
  leagueSlug: string;
  season: string;
  isRecognized: boolean;
};

function normalizeSeasonLabel(startYear: string, endYear?: string): string {
  if (!endYear || startYear === endYear) {
    return startYear;
  }
  return `${startYear}/${endYear}`;
}

function deriveSeasonBucketFromTimestamp(timestamp: number, fallbackSeason?: string): string {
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

function seasonSortValue(season?: string): number {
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

  // Titan day pages can show nearby cross-month fixtures; pick the nearest month bucket.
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
    // Current backtester still expects these fields; keep them neutral until event/pre-match enrichment lands.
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

function parseMatchesJson(data: string, filename: string): MatchData[] {
  const payload = JSON.parse(data) as Record<string, unknown>;

  if (payload && !Array.isArray(payload) && payload.match && (payload.asian_rows || payload.overunder_rows)) {
    const titanMatch = mapTitanPinnacleJsonToMatchData(payload, filename);
    return titanMatch ? [titanMatch] : [];
  }

  const metadata = parseImportMetadata(filename);
  const rows = Array.isArray(payload?.data) ? (payload.data as Array<Record<string, unknown>>) : [];
  if (!rows.length) {
    return [];
  }

  return rows.map((row) => mapJsonMatchRowToMatchData(row, metadata));
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve((event.target?.result as string) || '');
    reader.onerror = () => reject(reader.error ?? new Error(`Failed to read ${file.name}`));
    reader.readAsText(file);
  });
}

function parseCsvToMatches(data: string, filename: string): Promise<MatchData[]> {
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

function yieldToMainThread(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 0);
  });
}

function getMatchSortTimestamp(match: MatchData): number {
  if (Number.isFinite(match.timestamp) && match.timestamp > 0) {
    return match.timestamp;
  }

  const parsed = Date.parse(match.date_GMT);
  return Number.isNaN(parsed) ? 0 : Math.floor(parsed / 1000);
}

function buildMatchKey(match: MatchData): string {
  return [
    match.league || '',
    match.season || '',
    getMatchSortTimestamp(match),
    match.home_team_name?.trim().toLowerCase() || '',
    match.away_team_name?.trim().toLowerCase() || '',
    match.home_team_goal_count,
    match.away_team_goal_count,
  ].join('|');
}

function normalizeExistingSeasonLabel(season?: string): string | undefined {
  if (!season) return season;
  const rangeMatch = season.match(/^(\d{4})\/(\d{4})$/);
  if (rangeMatch) {
    return normalizeSeasonLabel(rangeMatch[1], rangeMatch[2]);
  }
  return season;
}

function getMatchLeagueValue(match: MatchData): string {
  if ((match as MatchData & { league_name_zh?: string }).league_name_zh?.trim()) {
    return (match as MatchData & { league_name_zh?: string }).league_name_zh!.trim();
  }
  if (match.source_league_name?.trim()) {
    return match.source_league_name.trim();
  }
  if (match.league?.trim()) {
    return match.league.trim();
  }
  return 'Unknown League';
}

function getResolvedCountryKey(match: MatchData): string {
  if (match.country && match.country !== 'unknown' && match.country !== 'other') {
    return match.country;
  }

  const rawLeagueName = getMatchLeagueValue(match);
  if (rawLeagueName && rawLeagueName !== 'Unknown League') {
    const inferred = inferLeagueCatalogEntryFromName(rawLeagueName).countryKey;
    if (inferred && inferred !== 'unknown' && inferred !== 'other') {
      return inferred;
    }
  }

  const fallback = getLeagueCatalogEntry(
    match.league?.trim()
      ? normalizeLeagueCatalogSlug(match.league)
      : normalizeLeagueCatalogSlug(rawLeagueName)
  ).countryKey;

  return fallback || 'other';
}

function getResolvedLeagueLevelKey(match: MatchData): LeagueLevelKey {
  if (
    match.league_level_key &&
    match.league_level_key !== 'unknown' &&
    match.league_level_key !== 'other'
  ) {
    return match.league_level_key as LeagueLevelKey;
  }

  const rawLeagueName = getMatchLeagueValue(match);
  if (rawLeagueName && rawLeagueName !== 'Unknown League') {
    const inferred = inferLeagueCatalogEntryFromName(rawLeagueName).levelKey;
    if (inferred && inferred !== 'other') {
      return inferred;
    }
  }

  return 'other';
}

function enrichMatchMetadata(match: MatchData): MatchData {
  const rawLeagueName = getMatchLeagueValue(match);
  const normalizedSlug = rawLeagueName && rawLeagueName !== 'Unknown League'
    ? (findLeagueCatalogSlugByName(rawLeagueName) ?? normalizeLeagueCatalogSlug(rawLeagueName))
    : normalizeLeagueCatalogSlug(match.league || 'unknown-league');
  const catalogMeta = getLeagueCatalogEntry(normalizedSlug);
  const inferredMeta = rawLeagueName && rawLeagueName !== 'Unknown League'
    ? inferLeagueCatalogEntryFromName(rawLeagueName)
    : null;
  const leagueMeta = inferredMeta && inferredMeta.countryKey !== 'other'
    ? inferredMeta
    : catalogMeta;
  const normalizedSeason = normalizeExistingSeasonLabel(match.season ? String(match.season) : undefined);

  return {
    ...match,
    league: rawLeagueName && rawLeagueName !== 'Unknown League' ? rawLeagueName : match.league,
    country:
      match.country && match.country !== 'unknown' && match.country !== 'other'
        ? match.country
        : leagueMeta.countryKey,
    league_level:
      match.league_level && match.league_level !== 'unknown' && match.league_level !== 'other'
        ? match.league_level
        : leagueMeta.levelKey,
    league_level_key:
      match.league_level_key && match.league_level_key !== 'unknown' && match.league_level_key !== 'other'
        ? match.league_level_key
        : leagueMeta.levelKey,
    source_season: match.source_season ?? match.season,
    season: deriveSeasonBucketFromTimestamp(getMatchSortTimestamp(match), normalizedSeason),
    year: deriveSeasonBucketFromTimestamp(getMatchSortTimestamp(match), normalizedSeason),
  };
}

function getMatchCountryLabel(match: MatchData, lang: Language): string {
  const resolvedCountry = getResolvedCountryKey(match);
  if (resolvedCountry && resolvedCountry !== 'other' && resolvedCountry !== 'unknown') {
    return getCountryDisplayName(resolvedCountry, lang);
  }
  return lang === 'zh' ? '其他' : 'Other';
}

function getMatchLeagueLabel(match: MatchData, lang: Language): string {
  const rawLeague = getMatchLeagueValue(match);
  if (rawLeague !== 'Unknown League') {
    return rawLeague;
  }
  return getLeagueDisplayName(match.league || '', lang);
}

function getMatchLeagueHeading(match: MatchData, lang: Language): string {
  const countryLabel = getMatchCountryLabel(match, lang);
  const leagueLabel = getMatchLeagueLabel(match, lang);
  const season = match.season ? String(match.season) : '';

  if (countryLabel && countryLabel !== '其他' && countryLabel !== 'Other') {
    return `${countryLabel} - ${leagueLabel} ${season}`.trim();
  }

  return `${leagueLabel} ${season}`.trim();
}

function getOpeningOddsSummary(match: MatchData): string {
  if (
    match.opening_ou_over_odds !== undefined &&
    match.opening_ou_under_odds !== undefined &&
    match.opening_ou_line
  ) {
    return `${match.opening_ou_over_odds} / ${match.opening_ou_under_odds} @ ${match.opening_ou_line}`;
  }

  if (match.odds_ft_home_team_win || match.odds_ft_draw || match.odds_ft_away_team_win) {
    return `${match.odds_ft_home_team_win} / ${match.odds_ft_draw} / ${match.odds_ft_away_team_win}`;
  }

  return '—';
}

function getReferenceAsianSummary(
  match: MatchData,
  lang: Language,
  asianReference: StrategyConfig['asianReference']
): string {
  const isClosing = asianReference === 'closing';
  const preferredLine = isClosing ? match.closing_asian_line : match.opening_asian_line;
  const preferredHomeOdds = isClosing ? match.closing_asian_home_odds : match.opening_asian_home_odds;
  const preferredAwayOdds = isClosing ? match.closing_asian_away_odds : match.opening_asian_away_odds;
  const fallbackLine = isClosing ? match.opening_asian_line : match.closing_asian_line;
  const fallbackHomeOdds = isClosing ? match.opening_asian_home_odds : match.closing_asian_home_odds;
  const fallbackAwayOdds = isClosing ? match.opening_asian_away_odds : match.closing_asian_away_odds;
  const line = preferredLine && preferredLine !== '封' ? preferredLine : fallbackLine;
  const homeOdds = preferredLine && preferredLine !== '封' ? preferredHomeOdds : fallbackHomeOdds;
  const awayOdds = preferredLine && preferredLine !== '封' ? preferredAwayOdds : fallbackAwayOdds;
  const hdpValue = parseAsianLineToHdpValue(line);
  const sideLabel = hdpValue === null
    ? ''
    : hdpValue < 0
      ? (lang === 'zh' ? '主让' : 'Home')
      : hdpValue > 0
        ? (lang === 'zh' ? '客让' : 'Away')
        : (lang === 'zh' ? '平手' : 'Even');
  if (!line) return '—';
  return `${sideLabel ? `${sideLabel} ` : ''}${line} (${homeOdds ?? '-'} / ${awayOdds ?? '-'})`;
}

function mergeUniqueMatches(existing: MatchData[], incoming: MatchData[]): MatchData[] {
  const mergedMap = new Map<string, MatchData>();

  for (const rawMatch of existing) {
    const match = enrichMatchMetadata(rawMatch);
    mergedMap.set(buildMatchKey(match), match);
  }

  for (const rawMatch of incoming) {
    const match = enrichMatchMetadata(rawMatch);
    const key = buildMatchKey(match);
    const current = mergedMap.get(key);

    if (!current) {
      mergedMap.set(key, match);
      continue;
    }

    const currentIsUnknownLeague =
      !current.source_league_name ||
      current.source_league_name === 'Unknown League' ||
      !current.league ||
      current.league === 'unknown-league';
    const nextHasStructuredLeague = Boolean(match.source_league_name) || (match.league && match.league !== 'unknown-league');
    const currentHasNoTitan = !current.has_pinnacle && !current.titan_match_id;
    const nextHasTitan = Boolean(match.has_pinnacle || match.titan_match_id);
    const currentHasWeakCountry = !current.country || current.country === 'unknown' || current.country === 'other';
    const nextHasStrongCountry = Boolean(match.country && match.country !== 'unknown' && match.country !== 'other');
    const currentHasWeakLevel = !current.league_level_key || current.league_level_key === 'unknown' || current.league_level_key === 'other';
    const nextHasStrongLevel = Boolean(match.league_level_key && match.league_level_key !== 'unknown' && match.league_level_key !== 'other');

    if (
      (currentIsUnknownLeague && nextHasStructuredLeague) ||
      (currentHasNoTitan && nextHasTitan) ||
      (currentHasWeakCountry && nextHasStrongCountry) ||
      (currentHasWeakLevel && nextHasStrongLevel)
    ) {
      mergedMap.set(key, match);
    }
  }

  return Array.from(mergedMap.values());
}

function computeMaxOutcomeStreakWithinDays(
  triggeredResults: BacktestResult[],
  targetIsWin: boolean,
  windowDays: number | null
): number {
  return computeMaxOutcomeStreakSegmentWithinDays(triggeredResults, targetIsWin, windowDays).length;
}

function computeMaxOutcomeStreakSegmentWithinDays(
  triggeredResults: BacktestResult[],
  targetIsWin: boolean,
  windowDays: number | null
): { length: number; keys: string[] } {
  const sorted = [...triggeredResults].sort((a, b) => getMatchSortTimestamp(a.match) - getMatchSortTimestamp(b.match));
  let bestKeys: string[] = [];
  const currentRun: { key: string; timestamp: number }[] = [];

  for (const result of sorted) {
    if (result.isWin !== targetIsWin) {
      currentRun.length = 0;
      continue;
    }

    const timestamp = getMatchSortTimestamp(result.match);
    currentRun.push({ key: buildMatchKey(result.match), timestamp });

    if (windowDays !== null) {
      const maxSpanSeconds = windowDays * 24 * 60 * 60;
      while (
        currentRun.length > 0 &&
        timestamp - currentRun[0].timestamp > maxSpanSeconds
      ) {
        currentRun.shift();
      }
    }

    if (currentRun.length > bestKeys.length) {
      bestKeys = currentRun.map((item) => item.key);
    }
  }

  return {
    length: bestKeys.length,
    keys: bestKeys,
  };
}

type AnalysisRow = {
  label: string;
  sample: number;
  wins: number;
  losses: number;
  winRate: number;
  roi: number;
  netProfit: number;
};

function parseOuLineToNumber(line?: string): number | null {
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

function bucketEntryMinute(minute: number): string {
  if (!Number.isFinite(minute)) return '未知';
  if (minute < 70) return '<70';
  if (minute <= 74) return '70-74';
  if (minute <= 79) return '75-79';
  if (minute <= 84) return '80-84';
  return '85+';
}

function bucketEntryOdds(odds?: number): string {
  if (!Number.isFinite(odds ?? NaN)) return '未知';
  if ((odds ?? 0) < 0.9) return '0.75-0.89';
  if ((odds ?? 0) < 1.0) return '0.90-0.99';
  if ((odds ?? 0) < 1.1) return '1.00-1.09';
  return '1.10+';
}

function bucketEntryLine(line?: string): string {
  const value = parseOuLineToNumber(line);
  if (value === null) return '未知';
  if (value <= 0.5) return '<=0.5';
  if (value <= 1.5) return '0.75-1.5';
  if (value <= 2.5) return '1.75-2.5';
  return '>2.5';
}

function bucketOpeningOu(line?: string): string {
  const value = parseOuLineToNumber(line);
  if (value === null) return '未知';
  if (value <= 2.0) return '<=2.0';
  if (value <= 2.5) return '2.25-2.5';
  if (value <= 3.0) return '2.75-3.0';
  return '>3.0';
}

function bucketOpeningAsian(match: MatchData): string {
  const value = Math.abs(parseAsianLineToHdpValue(match.opening_asian_line) ?? match.inferred_hdp ?? 0);
  if (!Number.isFinite(value)) return '未知';
  if (value <= 0.25) return '0-0.25';
  if (value <= 0.75) return '0.5-0.75';
  if (value <= 1.5) return '1.0-1.5';
  return '1.75+';
}

function bucketOddsDeltaVsOpen(result: BacktestResult): string {
  const openOdds = result.match.opening_ou_over_odds;
  const entryOdds = result.entryOdds;
  if (!Number.isFinite(openOdds ?? NaN) || !Number.isFinite(entryOdds ?? NaN)) return '未知';
  const delta = (entryOdds ?? 0) - (openOdds ?? 0);
  if (delta <= -0.08) return '<=-0.08';
  if (delta < 0) return '(-0.08,0)';
  if (delta <= 0.08) return '[0,0.08]';
  return '>0.08';
}

function bucketZeroZero(result: BacktestResult): string {
  return result.scoreAtTrigger.home === 0 && result.scoreAtTrigger.away === 0 ? '0-0' : '非0-0';
}

function createAnalysisRows(
  rows: BacktestResult[],
  getLabel: (result: BacktestResult) => string
): AnalysisRow[] {
  const grouped = new Map<string, { sample: number; wins: number; netProfit: number }>();

  for (const result of rows) {
    const rawLabel = getLabel(result);
    const label = rawLabel && rawLabel.trim() ? rawLabel.trim() : '未知';
    const current = grouped.get(label) ?? { sample: 0, wins: 0, netProfit: 0 };
    current.sample += 1;
    if (result.isWin) current.wins += 1;
    current.netProfit += result.isWin ? (result.entryOdds ?? 0) : -1;
    grouped.set(label, current);
  }

  return Array.from(grouped.entries())
    .map(([label, value]) => {
      const losses = value.sample - value.wins;
      return {
        label,
        sample: value.sample,
        wins: value.wins,
        losses,
        winRate: value.sample > 0 ? (value.wins / value.sample) * 100 : 0,
        roi: value.sample > 0 ? (value.netProfit / value.sample) * 100 : 0,
        netProfit: value.netProfit,
      };
    });
}

async function fetchPresets(): Promise<StrategyPreset[]> {
  const response = await fetch('/api/strategy-presets');
  if (!response.ok) {
    throw new Error('Failed to load strategy presets');
  }
  return response.json();
}

async function createPreset(name: string, config: StrategyConfig): Promise<StrategyPreset> {
  const response = await fetch('/api/strategy-presets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, config }),
  });
  if (!response.ok) {
    throw new Error('Failed to save strategy preset');
  }
  return response.json();
}

async function updatePreset(id: string, name: string, config: StrategyConfig): Promise<StrategyPreset> {
  const response = await fetch(`/api/strategy-presets/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, config }),
  });
  if (!response.ok) {
    throw new Error('Failed to update strategy preset');
  }
  return response.json();
}

async function deletePreset(id: string): Promise<void> {
  const response = await fetch(`/api/strategy-presets/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete strategy preset');
  }
}

const HDP_LIST = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5];
const INITIAL_HDP_MATRIX: Record<string, HdpStrategySetting> = HDP_LIST.reduce((acc, hdp) => {
  acc[hdp.toString()] = {
    enabled: true,
    trailingGoals: (hdp === 0.5 || hdp === 0.75) ? 2 : 1,
    allowFavoriteToScore: false
  };
  return acc;
}, {} as Record<string, HdpStrategySetting>);

const DEFAULT_CONFIG: StrategyConfig = {
  hdpMatrix: INITIAL_HDP_MATRIX,
  enableTrailingStrategy: true,
  enableLeadingStrategy: false,
  leadingMaxGoals: 1,
  leagueBlacklist: [],
  requireRedCardForOpponent: false,
  trailingDurationRange: [0, 90],
  resetTrailingDurationOnFavoriteGoal: false,
  entryOddsRange: [0.75, 1.2],
  asianReference: 'opening',
  zeroZeroFilter: {
    enabled: false,
    entryMinuteRange: [75, 79],
    minOpeningOu: 2.75,
    maxAllowedDropFromOpen: 0.08,
  },
};

function createDefaultHdpMatrix(): Record<string, HdpStrategySetting> {
  return HDP_LIST.reduce((acc, hdp) => {
    acc[hdp.toString()] = {
      enabled: true,
      trailingGoals: (hdp === 0.5 || hdp === 0.75) ? 2 : 1,
      allowFavoriteToScore: false,
    };
    return acc;
  }, {} as Record<string, HdpStrategySetting>);
}

function normalizeStrategyConfig(config?: StrategyConfig | null): StrategyConfig {
  const normalizedMatrix = createDefaultHdpMatrix();
  for (const [key, value] of Object.entries(config?.hdpMatrix ?? {})) {
    normalizedMatrix[key] = {
      enabled: value?.enabled ?? normalizedMatrix[key]?.enabled ?? true,
      trailingGoals: value?.trailingGoals ?? normalizedMatrix[key]?.trailingGoals ?? 1,
      allowFavoriteToScore: value?.allowFavoriteToScore ?? normalizedMatrix[key]?.allowFavoriteToScore ?? false,
    };
  }

  return {
    ...DEFAULT_CONFIG,
    ...config,
    hdpMatrix: normalizedMatrix,
    leagueBlacklist: Array.isArray(config?.leagueBlacklist)
      ? Array.from(
          new Set(
            config!.leagueBlacklist
              .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
              .map((item) => item.trim())
          )
        )
      : [],
    zeroZeroFilter: {
      ...DEFAULT_CONFIG.zeroZeroFilter,
      ...(config?.zeroZeroFilter ?? {}),
      entryMinuteRange: config?.zeroZeroFilter?.entryMinuteRange ?? DEFAULT_CONFIG.zeroZeroFilter!.entryMinuteRange,
    },
  };
}

function getStrategyTypeLabel(strategyType: StrategyMode, lang: Language): string {
  return strategyType === 'leading'
    ? TRANSLATIONS[lang].strategyTypeLeading
    : TRANSLATIONS[lang].strategyTypeTrailing;
}

type ImportWorkerResponse =
  | {
      id: string;
      type: 'success';
      matches: MatchData[];
    }
  | {
      id: string;
      type: 'error';
      error: string;
    };

let nextImportWorkerRequestId = 0;

function parseFileWithImportWorker(file: File): Promise<MatchData[]> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./workers/importWorker.ts', import.meta.url), { type: 'module' });
    const requestId = `import-${++nextImportWorkerRequestId}`;

    const cleanup = () => {
      worker.terminate();
    };

    worker.onmessage = (event: MessageEvent<ImportWorkerResponse>) => {
      if (event.data.id !== requestId) return;
      cleanup();

      if (event.data.type === 'success') {
        resolve(event.data.matches);
        return;
      }

      reject(new Error(event.data.error || `Failed to parse ${file.name}`));
    };

    worker.onerror = (event) => {
      cleanup();
      reject(new Error(event.message || `Failed to parse ${file.name}`));
    };

    worker.postMessage({
      id: requestId,
      file,
    });
  });
}

export default function App() {
  const [lang, setLang] = useState<Language>('zh');
  const [matches, setMatches] = useState<MatchData[]>([]);
  const [config, setConfig] = useState<StrategyConfig>(() => normalizeStrategyConfig(DEFAULT_CONFIG));
  const [results, setResults] = useState<BacktestResult[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [isBacktesting, setIsBacktesting] = useState(false);
  const [streakWindowDays, setStreakWindowDays] = useState<'all' | '1' | '2' | '3' | '4' | '5' | '7'>('all');
  const [presets, setPresets] = useState<StrategyPreset[]>([]);
  const [presetName, setPresetName] = useState('');
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [isPresetSaving, setIsPresetSaving] = useState(false);
  const [presetFeedback, setPresetFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'backtest' | 'analysis' | 'calculator'>('backtest');
  const [focusedStreakType, setFocusedStreakType] = useState<'win' | 'loss' | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'triggered' | 'not_triggered'>('all');
  const [resultOutcomeFilter, setResultOutcomeFilter] = useState<'all' | 'win' | 'loss'>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [selectedLeague, setSelectedLeague] = useState<string>('all');
  const [selectedSeason, setSelectedSeason] = useState<string>('all');
  const [selectedLeagueLevel, setSelectedLeagueLevel] = useState<string>('all');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const detailsCardRef = useRef<HTMLDivElement | null>(null);
  const matchesRef = useRef<MatchData[]>([]);

  useEffect(() => {
    matchesRef.current = matches;
  }, [matches]);

  // Manual Calculator State
  const [calcOdds, setCalcOdds] = useState({ home: 2.0, draw: 3.4, away: 3.6 });
  const calcResult = useMemo(() => {
    return inferAsianHandicap(calcOdds.home, calcOdds.draw, calcOdds.away);
  }, [calcOdds]);

  const t = TRANSLATIONS[lang];

  const matchesPassStructuredFilters = (
    match: MatchData,
    ignore?: 'country' | 'league' | 'season' | 'leagueLevel'
  ) => {
    if (ignore !== 'country' && selectedCountry !== 'all' && getResolvedCountryKey(match) !== selectedCountry) return false;
    if (ignore !== 'league' && selectedLeague !== 'all' && getMatchLeagueValue(match) !== selectedLeague) return false;
    if (ignore !== 'season' && selectedSeason !== 'all' && match.season !== selectedSeason) return false;
    if (ignore !== 'leagueLevel' && selectedLeagueLevel !== 'all' && getResolvedLeagueLevelKey(match) !== selectedLeagueLevel) return false;
    return true;
  };

  const availableCountries = useMemo(() => {
    const countries = new Set(
      matches
        .filter((match) => matchesPassStructuredFilters(match, 'country'))
        .map((match) => getResolvedCountryKey(match))
        .filter((country) => Boolean(country) && country !== 'other' && country !== 'unknown')
    );
    return ['all', ...Array.from(countries).sort((a, b) => getCountryDisplayName(String(a), lang).localeCompare(getCountryDisplayName(String(b), lang), lang === 'zh' ? 'zh-CN' : 'en'))];
  }, [matches, selectedLeague, selectedSeason, selectedLeagueLevel, lang]);

  const availableLeagues = useMemo(() => {
    const leagues = new Set(
      matches
        .filter((match) => matchesPassStructuredFilters(match, 'league'))
        .map((match) => getMatchLeagueValue(match))
        .filter(Boolean)
    );
    return [
      'all',
      ...Array.from(leagues).sort((a, b) => String(a).localeCompare(String(b), lang === 'zh' ? 'zh-CN' : 'en')),
    ];
  }, [matches, selectedCountry, selectedSeason, selectedLeagueLevel, lang]);

  const availableSeasons = useMemo(() => {
    const seasons = new Set(
      matches
        .filter((match) => matchesPassStructuredFilters(match, 'season'))
        .map((match) => match.season)
        .filter(Boolean)
    );
    return ['all', ...Array.from(seasons).sort((a, b) => seasonSortValue(String(b)) - seasonSortValue(String(a)))];
  }, [matches, selectedCountry, selectedLeague, selectedLeagueLevel]);

  const availableLeagueLevels = useMemo(() => {
    const levels = new Set(
      matches
        .filter((match) => matchesPassStructuredFilters(match, 'leagueLevel'))
        .map((match) => getResolvedLeagueLevelKey(match))
        .filter((level) => Boolean(level) && level !== 'other' && level !== 'unknown')
    );
    const levelOrder: LeagueLevelKey[] = ['top', 'second', 'lower', 'cup', 'continental', 'friendly', 'other'];
    return [
      'all',
      ...Array.from(levels).sort(
        (a, b) =>
          levelOrder.indexOf(String(a) as LeagueLevelKey) - levelOrder.indexOf(String(b) as LeagueLevelKey)
      ),
    ];
  }, [matches, selectedCountry, selectedLeague, selectedSeason]);

  useEffect(() => {
    fetchPresets()
      .then((loaded) => setPresets(loaded))
      .catch((error) => console.error('Failed to load presets:', error));
  }, []);

  useEffect(() => {
    if (selectedCountry !== 'all' && !availableCountries.includes(selectedCountry)) {
      setSelectedCountry('all');
    }
  }, [availableCountries, selectedCountry]);

  useEffect(() => {
    if (selectedLeague !== 'all' && !availableLeagues.includes(selectedLeague)) {
      setSelectedLeague('all');
    }
  }, [availableLeagues, selectedLeague]);

  useEffect(() => {
    if (selectedSeason !== 'all' && !availableSeasons.includes(selectedSeason)) {
      setSelectedSeason('all');
    }
  }, [availableSeasons, selectedSeason]);

  useEffect(() => {
    if (selectedLeagueLevel !== 'all' && !availableLeagueLevels.includes(selectedLeagueLevel)) {
      setSelectedLeagueLevel('all');
    }
  }, [availableLeagueLevels, selectedLeagueLevel]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const selectedFiles = Array.from(files as FileList).filter((file: File) => /\.(csv|json)$/i.test(file.name));
    if (selectedFiles.length === 0) {
      e.target.value = '';
      return;
    }

    setIsImporting(true);
    startTransition(() => {
      setResults([]);
    });

    try {
      const batchSize = 4;
      const importedMatches: MatchData[] = [];

      for (let start = 0; start < selectedFiles.length; start += batchSize) {
        const batch = selectedFiles.slice(start, start + batchSize);

        const parsedBatch: MatchData[][] = await Promise.all(
          batch.map(async (file) => {
            try {
              const parsed = await parseFileWithImportWorker(file);
              if (parsed.length === 0 && file.name.toLowerCase().endsWith('.json')) {
                console.warn(`Skipped JSON file without matches data: ${file.name}`);
              }
              return parsed;
            } catch (error) {
              console.error(`Failed to parse file: ${file.name}`, error);
              return [];
            }
          })
        );

        const batchMatches = parsedBatch.flat();
        if (batchMatches.length > 0) {
          importedMatches.push(...batchMatches);
        }

        await yieldToMainThread();
      }

      const mergedMatches = mergeUniqueMatches(matchesRef.current, importedMatches);
      matchesRef.current = mergedMatches;
      setMatches(mergedMatches);
    } finally {
      setIsImporting(false);
      e.target.value = '';
    }
  };

  const handleClearData = () => {
    setMatches([]);
    setResults([]);
  };

  const handleCreatePreset = async () => {
    const trimmedName = presetName.trim();
    if (!trimmedName) return;

    setIsPresetSaving(true);
    setPresetFeedback(null);
    try {
      const saved = await createPreset(trimmedName, config);
      const refreshed = await fetchPresets();
      setPresets(refreshed.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
      setSelectedPresetId(saved.id);
      setPresetName(saved.name);
      setPresetFeedback({ type: 'success', message: t.presetSaved });
    } catch (error) {
      console.error('Failed to save preset:', error);
      setPresetFeedback({ type: 'error', message: lang === 'zh' ? '方案保存失败' : 'Failed to save preset' });
    } finally {
      setIsPresetSaving(false);
    }
  };

  const handleApplyPreset = (preset: StrategyPreset) => {
    setConfig(normalizeStrategyConfig(preset.config));
    setPresetName(preset.name);
    setSelectedPresetId(preset.id);
    setPresetFeedback(null);
  };

  const handleUpdatePreset = async () => {
    if (!selectedPresetId) return;

    setIsPresetSaving(true);
    setPresetFeedback(null);
    try {
      const updated = await updatePreset(selectedPresetId, presetName.trim() || '未命名方案', config);
      const refreshed = await fetchPresets();
      setPresets(refreshed.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
      setPresetName(updated.name);
      setPresetFeedback({ type: 'success', message: t.presetUpdated });
    } catch (error) {
      console.error('Failed to update preset:', error);
      setPresetFeedback({ type: 'error', message: lang === 'zh' ? '方案更新失败' : 'Failed to update preset' });
    } finally {
      setIsPresetSaving(false);
    }
  };

  const handleDeletePreset = async () => {
    if (!selectedPresetId) return;

    setIsPresetSaving(true);
    setPresetFeedback(null);
    try {
      await deletePreset(selectedPresetId);
      const refreshed = await fetchPresets();
      setPresets(refreshed.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
      setSelectedPresetId(null);
      setPresetName('');
      setPresetFeedback({ type: 'success', message: t.presetDeleted });
    } catch (error) {
      console.error('Failed to delete preset:', error);
      setPresetFeedback({ type: 'error', message: lang === 'zh' ? '方案删除失败' : 'Failed to delete preset' });
    } finally {
      setIsPresetSaving(false);
    }
  };

  const handleNewPreset = () => {
    setSelectedPresetId(null);
    setPresetName('');
    setPresetFeedback(null);
  };

  const handleRunBacktest = () => {
    if (matches.length === 0) return;
    setIsBacktesting(true);

    window.setTimeout(async () => {
      const backtestResults: BacktestResult[] = [];
      const chunkSize = 500;
      const leagueBlacklist = new Set(
        (config.leagueBlacklist ?? [])
          .map((league) => league.trim())
          .filter(Boolean)
      );
      const candidateMatches = leagueBlacklist.size > 0
        ? matches.filter((match) => !leagueBlacklist.has(getMatchLeagueValue(match)))
        : matches;

      try {
        for (let index = 0; index < candidateMatches.length; index += chunkSize) {
          const chunk = candidateMatches.slice(index, index + chunkSize);

          for (const match of chunk) {
            try {
              backtestResults.push(runBacktest(match, config));
            } catch (error) {
              console.error('Backtest failed for match:', {
                home: match.home_team_name,
                away: match.away_team_name,
                date: match.date_GMT,
                error,
              });
            }
          }

          await yieldToMainThread();
        }

        startTransition(() => {
          setResults(backtestResults);
        });
      } catch (error) {
        console.error('Backtest batch failed:', error);
      } finally {
        startTransition(() => {
          setIsBacktesting(false);
        });
      }
    }, 0);
  };

  const handleExportCSV = () => {
    if (filteredResults.length === 0) return;

    const exportData = filteredResults.map(res => ({
      [lang === 'zh' ? '策略类型' : 'Strategy Type']: getStrategyTypeLabel(res.strategyType, lang),
      [lang === 'zh' ? '国家' : 'Country']: getMatchCountryLabel(res.match, lang),
      [lang === 'zh' ? '联赛' : 'League']: getMatchLeagueLabel(res.match, lang),
      [lang === 'zh' ? '联赛级别' : 'League Level']: getLeagueLevelDisplayName(getResolvedLeagueLevelKey(res.match), lang),
      [lang === 'zh' ? '赛季' : 'Season']: res.match.season,
      [lang === 'zh' ? '日期' : 'Date']: res.match.date_GMT,
      [lang === 'zh' ? '主队' : 'Home Team']: res.match.home_team_name,
      [lang === 'zh' ? '客队' : 'Away Team']: res.match.away_team_name,
      [lang === 'zh' ? '开盘大小球' : 'Opening O/U']: getOpeningOddsSummary(res.match),
      [lang === 'zh' ? '参考亚盘' : 'Reference AH']: getReferenceAsianSummary(res.match, lang, config.asianReference),
      [lang === 'zh' ? '是否触发' : 'Is Triggered']: res.isTriggered ? (lang === 'zh' ? '是' : 'Yes') : (lang === 'zh' ? '否' : 'No'),
      [lang === 'zh' ? '满足时间' : 'Qualify Time']: res.qualifyTime || '-',
      [lang === 'zh' ? '下注时间' : 'Entry Time']: res.triggerTime || '-',
      [lang === 'zh' ? '下注比分' : 'Entry Score']: res.isTriggered ? `${res.scoreAtTrigger.home} - ${res.scoreAtTrigger.away}` : '-',
      [lang === 'zh' ? '下注盘口' : 'Entry Line']: res.targetLine || '-',
      [lang === 'zh' ? '下注赔率' : 'Entry Odds']: res.entryOdds ?? '-',
      [lang === 'zh' ? '落后时长 (分)' : 'Trailing Duration (min)']: res.isTriggered ? res.trailingDuration : '-',
      [lang === 'zh' ? '绝杀进球时间' : 'Late Goal Time']: res.lateGoalTime || '-',
      [lang === 'zh' ? '最终比分' : 'Final Score']: `${res.match.home_team_goal_count} - ${res.match.away_team_goal_count}`,
      [lang === 'zh' ? '状态' : 'Status']: !res.isTriggered ? (lang === 'zh' ? '未触发' : 'Not Triggered') : (res.isWin ? (lang === 'zh' ? '盈利' : 'Win') : (lang === 'zh' ? '亏损' : 'Loss'))
    }));

    const csv = Papa.unparse(exportData);
    const blob = new Blob(["\ufeff" + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `backtest_results_${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredResults = useMemo(() => {
    let filtered = results;
    
    if (filterStatus === 'triggered') filtered = filtered.filter(r => r.isTriggered);
    else if (filterStatus === 'not_triggered') filtered = filtered.filter(r => !r.isTriggered);
    if (resultOutcomeFilter === 'win') filtered = filtered.filter(r => r.isTriggered && r.isWin);
    else if (resultOutcomeFilter === 'loss') filtered = filtered.filter(r => r.isTriggered && !r.isWin);

    if (selectedCountry !== 'all') filtered = filtered.filter(r => getResolvedCountryKey(r.match) === selectedCountry);
    if (selectedLeague !== 'all') filtered = filtered.filter(r => getMatchLeagueValue(r.match) === selectedLeague);
    if (selectedSeason !== 'all') filtered = filtered.filter(r => r.match.season === selectedSeason);
    if (selectedLeagueLevel !== 'all') filtered = filtered.filter(r => getResolvedLeagueLevelKey(r.match) === selectedLeagueLevel);

    return [...filtered].sort((a, b) => getMatchSortTimestamp(b.match) - getMatchSortTimestamp(a.match));
  }, [results, filterStatus, resultOutcomeFilter, selectedCountry, selectedLeague, selectedSeason, selectedLeagueLevel]);

  const triggeredResultsForStreaks = useMemo(() => {
    return filteredResults.filter((result) => result.isTriggered);
  }, [filteredResults]);

  const streakWindowDaysValue = useMemo(() => {
    return streakWindowDays === 'all' ? null : Number(streakWindowDays);
  }, [streakWindowDays]);

  const streakSegments = useMemo(() => {
    return {
      win: computeMaxOutcomeStreakSegmentWithinDays(triggeredResultsForStreaks, true, streakWindowDaysValue),
      loss: computeMaxOutcomeStreakSegmentWithinDays(triggeredResultsForStreaks, false, streakWindowDaysValue),
    };
  }, [triggeredResultsForStreaks, streakWindowDaysValue]);

  useEffect(() => {
    if (!focusedStreakType) return;
    const segment = streakSegments[focusedStreakType];
    if (segment.length === 0) {
      setFocusedStreakType(null);
      return;
    }
    detailsCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [focusedStreakType, streakSegments]);

  const visibleResults = useMemo(() => {
    if (focusedStreakType) {
      const focusKeys = streakSegments[focusedStreakType].keys;
      if (focusKeys.length > 0) {
        const keySet = new Set(focusKeys);
        const indexes = filteredResults
          .map((result, index) => (keySet.has(buildMatchKey(result.match)) ? index : -1))
          .filter((index) => index >= 0);

        if (indexes.length > 0) {
          const contextRows = 8;
          const start = Math.max(0, Math.min(...indexes) - contextRows);
          const end = Math.min(filteredResults.length, Math.max(...indexes) + contextRows + 1);
          return filteredResults.slice(start, end);
        }
      }
    }

    return filteredResults.slice(0, 500);
  }, [filteredResults, focusedStreakType, streakSegments]);

  const stats = useMemo(() => {
    const triggered = triggeredResultsForStreaks;
    const wins = triggered.filter(r => r.isWin);
    const winRate = triggered.length > 0 ? (wins.length / triggered.length) * 100 : 0;
    const losses = triggered.length - wins.length;
    const totalProfit = triggered.reduce((sum, result) => (
      sum + (result.isWin ? (result.entryOdds ?? 0) : -1)
    ), 0);
    const roi = triggered.length > 0 ? (totalProfit / triggered.length) * 100 : 0;
    
    return {
      total: filteredResults.length,
      triggered: triggered.length,
      wins: wins.length,
      losses,
      netWins: totalProfit,
      winRate: winRate.toFixed(2),
      roi: roi.toFixed(2),
      maxWinStreak: streakSegments.win.length,
      maxLossStreak: streakSegments.loss.length
    };
  }, [filteredResults, triggeredResultsForStreaks, streakSegments]);

  const analysisSourceResults = useMemo(() => {
    return results
      .filter((result) => result.isTriggered)
      .filter((result) => {
        if (selectedCountry !== 'all' && getResolvedCountryKey(result.match) !== selectedCountry) return false;
        if (selectedLeague !== 'all' && getMatchLeagueValue(result.match) !== selectedLeague) return false;
        if (selectedSeason !== 'all' && result.match.season !== selectedSeason) return false;
        if (selectedLeagueLevel !== 'all' && getResolvedLeagueLevelKey(result.match) !== selectedLeagueLevel) return false;
        return true;
      });
  }, [results, selectedCountry, selectedLeague, selectedSeason, selectedLeagueLevel]);

  const analysisLeagueRows = useMemo(() => {
    return createAnalysisRows(analysisSourceResults, (result) => getMatchLeagueLabel(result.match, lang))
      .sort((a, b) => a.roi - b.roi || a.netProfit - b.netProfit || b.sample - a.sample || a.label.localeCompare(b.label, lang === 'zh' ? 'zh-CN' : 'en'));
  }, [analysisSourceResults, lang]);

  const analysisCountryRows = useMemo(() => {
    return createAnalysisRows(analysisSourceResults, (result) => getMatchCountryLabel(result.match, lang))
      .sort((a, b) => a.roi - b.roi || a.netProfit - b.netProfit || b.sample - a.sample || a.label.localeCompare(b.label, lang === 'zh' ? 'zh-CN' : 'en'));
  }, [analysisSourceResults, lang]);

  const analysisLeagueLevelRows = useMemo(() => {
    return createAnalysisRows(analysisSourceResults, (result) => getLeagueLevelDisplayName(getResolvedLeagueLevelKey(result.match), lang))
      .sort((a, b) => a.roi - b.roi || a.netProfit - b.netProfit || b.sample - a.sample || a.label.localeCompare(b.label, lang === 'zh' ? 'zh-CN' : 'en'));
  }, [analysisSourceResults, lang]);

  const analysisEntryScoreRows = useMemo(() => {
    return createAnalysisRows(analysisSourceResults, (result) => `${result.scoreAtTrigger.home}-${result.scoreAtTrigger.away}`)
      .sort((a, b) => b.roi - a.roi || b.netProfit - a.netProfit || b.sample - a.sample);
  }, [analysisSourceResults]);

  const analysisEntryMinuteRows = useMemo(() => {
    return createAnalysisRows(analysisSourceResults, (result) => bucketEntryMinute(result.triggerTime))
      .sort((a, b) => b.roi - a.roi || b.netProfit - a.netProfit || b.sample - a.sample);
  }, [analysisSourceResults]);

  const analysisOpeningOuRows = useMemo(() => {
    return createAnalysisRows(analysisSourceResults, (result) => bucketOpeningOu(result.match.opening_ou_line))
      .sort((a, b) => b.roi - a.roi || b.netProfit - a.netProfit || b.sample - a.sample);
  }, [analysisSourceResults]);

  const analysisOpeningAsianRows = useMemo(() => {
    return createAnalysisRows(analysisSourceResults, (result) => bucketOpeningAsian(result.match))
      .sort((a, b) => b.roi - a.roi || b.netProfit - a.netProfit || b.sample - a.sample);
  }, [analysisSourceResults]);

  const analysisEntryLineRows = useMemo(() => {
    return createAnalysisRows(analysisSourceResults, (result) => bucketEntryLine(result.targetLine))
      .sort((a, b) => b.roi - a.roi || b.netProfit - a.netProfit || b.sample - a.sample);
  }, [analysisSourceResults]);

  const analysisEntryOddsRows = useMemo(() => {
    return createAnalysisRows(analysisSourceResults, (result) => bucketEntryOdds(result.entryOdds))
      .sort((a, b) => b.roi - a.roi || b.netProfit - a.netProfit || b.sample - a.sample);
  }, [analysisSourceResults]);

  const analysisOddsDeltaRows = useMemo(() => {
    return createAnalysisRows(analysisSourceResults, (result) => bucketOddsDeltaVsOpen(result))
      .sort((a, b) => b.roi - a.roi || b.netProfit - a.netProfit || b.sample - a.sample);
  }, [analysisSourceResults]);

  const analysisZeroZeroRows = useMemo(() => {
    return createAnalysisRows(analysisSourceResults, (result) => bucketZeroZero(result))
      .sort((a, b) => b.roi - a.roi || b.netProfit - a.netProfit || b.sample - a.sample);
  }, [analysisSourceResults]);

  const blacklistCandidates = useMemo(() => {
    return analysisLeagueRows.filter((row) => row.sample >= 20 && row.roi < 0 && row.netProfit < 0);
  }, [analysisLeagueRows]);

  const handleAddLeagueToBlacklist = (league: string) => {
    setConfig((prev) => normalizeStrategyConfig({
      ...prev,
      leagueBlacklist: Array.from(new Set([...(prev.leagueBlacklist ?? []), league.trim()].filter(Boolean))),
    }));
  };

  const handleRemoveLeagueFromBlacklist = (league: string) => {
    setConfig((prev) => normalizeStrategyConfig({
      ...prev,
      leagueBlacklist: (prev.leagueBlacklist ?? []).filter((item) => item !== league),
    }));
  };

  const handleClearLeagueBlacklist = () => {
    setConfig((prev) => normalizeStrategyConfig({
      ...prev,
      leagueBlacklist: [],
    }));
  };

  const chartData = useMemo(() => {
    return [
      { name: t.wins, value: stats.wins },
      { name: t.losses, value: stats.losses },
    ];
  }, [stats, t]);

  const COLORS = ['#10b981', '#ef4444'];
  const focusedStreakKeySet = useMemo(() => {
    if (!focusedStreakType) return new Set<string>();
    return new Set(streakSegments[focusedStreakType].keys);
  }, [focusedStreakType, streakSegments]);

  const handleFocusStreak = (type: 'win' | 'loss') => {
    const segment = streakSegments[type];
    if (segment.length === 0) return;
    setActiveTab('backtest');
    setFilterStatus('all');
    setFocusedStreakType((prev) => (prev === type ? null : type));
  };

  const renderAnalysisTable = (
    title: string,
    rows: AnalysisRow[],
    options?: {
      sortHint?: string;
      limit?: number;
      showBlacklistAction?: boolean;
    }
  ) => {
    const limit = options?.limit ?? 12;
    const visibleRows = rows.slice(0, limit);

    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
            <p className="text-[11px] text-slate-500 mt-1">
              {options?.sortHint ?? (lang === 'zh' ? '按 ROI 排序' : 'Sorted by ROI')}
            </p>
          </div>
          <span className="text-[11px] font-bold text-slate-500">{t.sample}: {rows.length}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white text-[11px] text-slate-500 font-bold">
                <th className="px-4 py-3 whitespace-nowrap">{t.group}</th>
                <th className="px-4 py-3 whitespace-nowrap text-right">{t.sample}</th>
                <th className="px-4 py-3 whitespace-nowrap text-right">{t.winRate}</th>
                <th className="px-4 py-3 whitespace-nowrap text-right">{t.roi}</th>
                <th className="px-4 py-3 whitespace-nowrap text-right">{t.profit}</th>
                {options?.showBlacklistAction ? (
                  <th className="px-4 py-3 whitespace-nowrap text-right">{t.blacklistTitle}</th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12px]">
              {visibleRows.map((row) => {
                const blacklisted = (config.leagueBlacklist ?? []).includes(row.label);
                return (
                  <tr key={`${title}-${row.label}`} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{row.label}</td>
                    <td className="px-4 py-3 text-right text-slate-600">{row.sample}</td>
                    <td className="px-4 py-3 text-right text-slate-600">{row.winRate.toFixed(2)}%</td>
                    <td className={cn("px-4 py-3 text-right font-semibold", row.roi > 0 ? "text-emerald-600" : row.roi < 0 ? "text-red-600" : "text-slate-600")}>
                      {row.roi.toFixed(2)}%
                    </td>
                    <td className={cn("px-4 py-3 text-right font-semibold", row.netProfit > 0 ? "text-emerald-600" : row.netProfit < 0 ? "text-red-600" : "text-slate-600")}>
                      {row.netProfit.toFixed(2)}
                    </td>
                    {options?.showBlacklistAction ? (
                      <td className="px-4 py-3 text-right">
                        {blacklisted ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveLeagueFromBlacklist(row.label)}
                            className="text-[11px] font-bold px-2 py-1 rounded border border-red-200 text-red-600 bg-red-50 hover:bg-red-100"
                          >
                            {t.removeBlacklist}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleAddLeagueToBlacklist(row.label)}
                            className="text-[11px] font-bold px-2 py-1 rounded border border-slate-200 text-slate-700 bg-white hover:bg-slate-100"
                          >
                            {t.addBlacklist}
                          </button>
                        )}
                      </td>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Trophy className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">{t.title}</h1>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={handleClearData}
              className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium"
              title={lang === 'zh' ? '清除数据' : 'Clear Data'}
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium text-slate-600"
            >
              <Languages className="w-4 h-4" />
              {lang === 'zh' ? 'English' : '中文'}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isImporting}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all"
            >
              <Upload className="w-4 h-4" />
              {isImporting ? t.importing : t.upload}
            </button>
            <input ref={fileInputRef} type="file" accept=".csv,.json" multiple className="hidden" onChange={handleFileUpload} />
            <button
              type="button"
              onClick={() => folderInputRef.current?.click()}
              disabled={isImporting}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all"
            >
              <Database className="w-4 h-4" />
              {isImporting ? t.importing : t.uploadFolder}
            </button>
            <input
              ref={folderInputRef}
              type="file"
              accept=".csv,.json"
              multiple
              className="hidden"
              onChange={handleFileUpload}
              {...({ webkitdirectory: '', directory: '' } as React.InputHTMLAttributes<HTMLInputElement>)}
            />
            <button 
              onClick={handleRunBacktest}
              disabled={isBacktesting || isImporting || matches.length === 0}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all shadow-sm"
            >
              {isBacktesting ? <Clock className="animate-spin w-4 h-4" /> : <Play className="w-4 h-4" />}
              {t.run}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Config & Stats */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Tabs */}
          <div className="flex bg-slate-200/50 p-1 rounded-xl">
            <button 
              onClick={() => setActiveTab('backtest')}
              className={cn(
                "flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2",
                activeTab === 'backtest' ? "bg-white shadow-sm text-indigo-600" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <Database className="w-4 h-4" /> {t.backtest}
            </button>
            <button 
              onClick={() => setActiveTab('analysis')}
              className={cn(
                "flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2",
                activeTab === 'analysis' ? "bg-white shadow-sm text-indigo-600" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <BarChart3 className="w-4 h-4" /> {t.analysis}
            </button>
            <button 
              onClick={() => setActiveTab('calculator')}
              className={cn(
                "flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2",
                activeTab === 'calculator' ? "bg-white shadow-sm text-indigo-600" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <Target className="w-4 h-4" /> {t.calculator}
            </button>
          </div>

          {/* Stats Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-600" />
                {t.summary}
              </h2>
              <div className="flex items-center gap-3 shrink-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-500 font-bold whitespace-nowrap">{t.streakWindow}</span>
                  <select
                    value={streakWindowDays}
                    onChange={(e) => setStreakWindowDays(e.target.value as typeof streakWindowDays)}
                    className="w-16 bg-white border border-slate-200 rounded px-2 py-1 text-[11px] font-semibold text-slate-700 text-center"
                  >
                    <option value="all">{t.allWindow}</option>
                    {['1', '2', '3', '4', '5', '7'].map((value) => (
                      <option key={value} value={value}>
                        {lang === 'zh' ? `${value}天` : `${value}d`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                <p className="text-[12px] text-slate-500 font-bold tracking-wide mb-2">{t.winRate}</p>
                <p className="text-xl font-semibold text-indigo-600 leading-none">{stats.winRate}%</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                <p className="text-[12px] text-slate-500 font-bold tracking-wide mb-2">{t.triggered}</p>
                <p className="text-xl font-semibold text-slate-800 leading-none">{stats.triggered}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                <p className="text-[12px] text-slate-500 font-bold tracking-wide mb-2">{t.netWins}</p>
                <p className={cn(
                  "text-xl font-semibold leading-none",
                  stats.netWins > 0 ? "text-emerald-600" : stats.netWins < 0 ? "text-red-600" : "text-slate-800"
                )}>
                  {stats.netWins.toFixed(2)}
                </p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                <p className="text-[12px] text-slate-500 font-bold tracking-wide mb-2">{t.roi}</p>
                <p className={cn(
                  "text-xl font-semibold leading-none",
                  Number(stats.roi) > 0 ? "text-emerald-600" : Number(stats.roi) < 0 ? "text-red-600" : "text-slate-800"
                )}>
                  {stats.roi}%
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleFocusStreak('win')}
                className={cn(
                  "bg-slate-50 p-4 rounded-xl border text-center transition-colors",
                  stats.maxWinStreak > 0 ? "hover:bg-emerald-50 cursor-pointer" : "cursor-default",
                  focusedStreakType === 'win' ? "border-emerald-300 bg-emerald-50" : "border-slate-100"
                )}
              >
                <p className="text-[12px] text-slate-500 font-bold tracking-wide mb-2">{t.maxWinStreak}</p>
                <p className="text-xl font-semibold text-emerald-600 leading-none">{stats.maxWinStreak}</p>
              </button>
              <button
                type="button"
                onClick={() => handleFocusStreak('loss')}
                className={cn(
                  "bg-slate-50 p-4 rounded-xl border text-center transition-colors",
                  stats.maxLossStreak > 0 ? "hover:bg-red-50 cursor-pointer" : "cursor-default",
                  focusedStreakType === 'loss' ? "border-red-300 bg-red-50" : "border-slate-100"
                )}
              >
                <p className="text-[12px] text-slate-500 font-bold tracking-wide mb-2">{t.maxLossStreak}</p>
                <p className="text-xl font-semibold text-red-600 leading-none">{stats.maxLossStreak}</p>
              </button>
            </div>

            {stats.triggered > 0 && (
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Granular HDP Matrix Config */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <Settings className="w-5 h-5 text-indigo-600" />
              {t.config}
            </h2>
            
            <div className="space-y-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-indigo-600" />
                    {t.presetTitle}
                  </h3>
                  <button
                    type="button"
                    onClick={handleNewPreset}
                    className="text-[11px] font-bold text-slate-500 hover:text-slate-700 transition-colors"
                  >
                    {t.newPreset}
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={presetName}
                    onChange={(e) => setPresetName(e.target.value)}
                    placeholder={t.presetPlaceholder}
                    className="flex-1 bg-white border border-slate-200 rounded px-3 py-2 text-xs text-slate-700"
                  />
                  <button
                    type="button"
                    onClick={handleCreatePreset}
                    disabled={isPresetSaving || !presetName.trim()}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-3 py-2 rounded text-xs font-bold flex items-center gap-1 shrink-0"
                  >
                    <Save className="w-3 h-3" />
                    {t.savePreset}
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleUpdatePreset}
                    disabled={isPresetSaving || !selectedPresetId}
                    className="flex-1 bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-50 text-slate-700 px-3 py-2 rounded text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <Pencil className="w-3 h-3" />
                    {t.updatePreset}
                  </button>
                  <button
                    type="button"
                    onClick={handleDeletePreset}
                    disabled={isPresetSaving || !selectedPresetId}
                    className="flex-1 bg-white border border-red-200 hover:bg-red-50 disabled:opacity-50 text-red-600 px-3 py-2 rounded text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    {t.deletePreset}
                  </button>
                </div>
                {presetFeedback && (
                  <div
                    className={cn(
                      "text-[11px] font-medium px-2 py-1 rounded border",
                      presetFeedback.type === 'success'
                        ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                        : "bg-red-50 text-red-700 border-red-100"
                    )}
                  >
                    {presetFeedback.message}
                  </div>
                )}
                <div className="space-y-2">
                  <p className="text-[10px] uppercase font-bold text-slate-500">{t.presetList}</p>
                  <div className="max-h-44 overflow-y-auto pr-1">
                    {presets.length === 0 ? (
                      <div className="text-xs text-slate-400">{lang === 'zh' ? '暂无已保存方案' : 'No presets yet'}</div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        {presets.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleApplyPreset(preset)}
                            title={preset.name}
                            className={cn(
                              "w-full text-left px-2 py-2 rounded-lg border transition-colors min-w-0",
                              selectedPresetId === preset.id
                                ? "border-indigo-200 bg-indigo-50"
                                : "border-slate-200 bg-white hover:bg-slate-50"
                            )}
                          >
                            <div className="text-[11px] font-semibold text-slate-700 truncate">{preset.name}</div>
                            <div className="text-[9px] text-slate-400 mt-1 truncate">
                              {new Date(preset.updatedAt).toLocaleString('zh-CN', {
                                hour12: false,
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold">{t.asianReference}</label>
                  <select
                    value={config.asianReference ?? 'opening'}
                    onChange={(e) => setConfig({ ...config, asianReference: e.target.value as 'opening' | 'closing' })}
                    className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                  >
                    <option value="opening">{t.openingRef}</option>
                    <option value="closing">{t.closingRef}</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold">{t.minOdds}</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={config.entryOddsRange?.[0] ?? 0.75}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        entryOddsRange: [parseFloat(e.target.value) || 0, config.entryOddsRange?.[1] ?? 1.2],
                      })
                    }
                    className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold">{t.maxOdds}</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={config.entryOddsRange?.[1] ?? 1.2}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        entryOddsRange: [config.entryOddsRange?.[0] ?? 0.75, parseFloat(e.target.value) || 1.2],
                      })
                    }
                    className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                  />
                </div>
              </div>

              {/* Trailing Duration Range */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <label className="text-[10px] text-slate-500 uppercase font-bold">
                  {t.trailingDuration}
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <input 
                    type="number" 
                    value={config.trailingDurationRange?.[0]}
                    onChange={(e) => setConfig({...config, trailingDurationRange: [parseInt(e.target.value), config.trailingDurationRange![1]]})}
                    className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                  />
                  <span className="text-slate-400">-</span>
                  <input 
                    type="number" 
                    value={config.trailingDurationRange?.[1]}
                    onChange={(e) => setConfig({...config, trailingDurationRange: [config.trailingDurationRange![0], parseInt(e.target.value)]})}
                    className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                  />
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <input
                    type="checkbox"
                    id="reset-trailing-on-goal"
                    checked={config.resetTrailingDurationOnFavoriteGoal ?? false}
                    onChange={(e) => setConfig({...config, resetTrailingDurationOnFavoriteGoal: e.target.checked})}
                    className="w-4 h-4 text-indigo-600 rounded border-slate-300"
                  />
                  <label htmlFor="reset-trailing-on-goal" className="text-xs text-slate-600 font-medium">
                    {t.resetOnFavoriteGoal}
                  </label>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                <label className="text-[10px] text-slate-500 uppercase font-bold">{t.strategyMode}</label>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                    <input
                      type="checkbox"
                      checked={config.enableTrailingStrategy !== false}
                      onChange={(e) => setConfig({
                        ...config,
                        enableTrailingStrategy: e.target.checked,
                      })}
                      className="w-4 h-4 text-indigo-600 rounded border-slate-300"
                    />
                    {t.trailingStrategy}
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                    <input
                      type="checkbox"
                      checked={Boolean(config.enableLeadingStrategy)}
                      onChange={(e) => setConfig({
                        ...config,
                        enableLeadingStrategy: e.target.checked,
                      })}
                      className="w-4 h-4 text-indigo-600 rounded border-slate-300"
                    />
                    {t.leadingStrategy}
                  </label>
                </div>
                {config.enableLeadingStrategy ? (
                  <div className="flex items-center gap-2">
                    <label className="text-[10px] text-slate-500 uppercase font-bold">{t.leadingMaxGoals}</label>
                    <input
                      type="number"
                      min="1"
                      max="3"
                      value={config.leadingMaxGoals ?? 1}
                      onChange={(e) => setConfig({
                        ...config,
                        leadingMaxGoals: Math.max(1, parseInt(e.target.value || '1', 10)),
                      })}
                      className="w-16 bg-white border border-slate-200 rounded px-2 py-1 text-xs text-center"
                    />
                  </div>
                ) : null}
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="zero-zero-filter"
                    checked={Boolean(config.zeroZeroFilter?.enabled)}
                    onChange={(e) => setConfig({
                      ...config,
                      zeroZeroFilter: {
                        ...(config.zeroZeroFilter ?? DEFAULT_CONFIG.zeroZeroFilter!),
                        enabled: e.target.checked,
                      },
                    })}
                    className="w-4 h-4 text-indigo-600 rounded border-slate-300"
                  />
                  <label htmlFor="zero-zero-filter" className="text-xs text-slate-600 font-medium">
                    {t.zeroZeroFilterEnabled}
                  </label>
                </div>
                <label className="text-[10px] text-slate-500 uppercase font-bold">{t.zeroZeroFilterTitle}</label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-slate-500 uppercase font-bold">{t.zeroZeroEntryMinuteRange}</label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="number"
                        value={config.zeroZeroFilter?.entryMinuteRange?.[0] ?? 75}
                        onChange={(e) => setConfig({
                          ...config,
                          zeroZeroFilter: {
                            ...(config.zeroZeroFilter ?? DEFAULT_CONFIG.zeroZeroFilter!),
                            entryMinuteRange: [
                              parseInt(e.target.value || '0', 10),
                              config.zeroZeroFilter?.entryMinuteRange?.[1] ?? 79,
                            ],
                          },
                        })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                      />
                      <span className="text-slate-400">-</span>
                      <input
                        type="number"
                        value={config.zeroZeroFilter?.entryMinuteRange?.[1] ?? 79}
                        onChange={(e) => setConfig({
                          ...config,
                          zeroZeroFilter: {
                            ...(config.zeroZeroFilter ?? DEFAULT_CONFIG.zeroZeroFilter!),
                            entryMinuteRange: [
                              config.zeroZeroFilter?.entryMinuteRange?.[0] ?? 75,
                              parseInt(e.target.value || '0', 10),
                            ],
                          },
                        })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 uppercase font-bold">{t.zeroZeroMinOpeningOu}</label>
                    <input
                      type="number"
                      step="0.25"
                      value={config.zeroZeroFilter?.minOpeningOu ?? 2.75}
                      onChange={(e) => setConfig({
                        ...config,
                        zeroZeroFilter: {
                          ...(config.zeroZeroFilter ?? DEFAULT_CONFIG.zeroZeroFilter!),
                          minOpeningOu: parseFloat(e.target.value || '0'),
                        },
                      })}
                      className="w-full mt-1 bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 uppercase font-bold">{t.zeroZeroMaxDrop}</label>
                    <input
                      type="number"
                      step="0.01"
                      value={config.zeroZeroFilter?.maxAllowedDropFromOpen ?? 0.08}
                      onChange={(e) => setConfig({
                        ...config,
                        zeroZeroFilter: {
                          ...(config.zeroZeroFilter ?? DEFAULT_CONFIG.zeroZeroFilter!),
                          maxAllowedDropFromOpen: parseFloat(e.target.value || '0'),
                        },
                      })}
                      className="w-full mt-1 bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <label className="text-[10px] text-slate-500 uppercase font-bold">{t.blacklistTitle}</label>
                  <button
                    type="button"
                    onClick={handleClearLeagueBlacklist}
                    disabled={(config.leagueBlacklist ?? []).length === 0}
                    className="text-[10px] font-bold text-red-600 disabled:text-slate-300"
                  >
                    {t.clearBlacklist}
                  </button>
                </div>
                {(config.leagueBlacklist ?? []).length === 0 ? (
                  <div className="text-[11px] text-slate-400">{t.blacklistEmpty}</div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {(config.leagueBlacklist ?? []).map((league) => (
                      <button
                        key={league}
                        type="button"
                        onClick={() => handleRemoveLeagueFromBlacklist(league)}
                        className="px-2 py-1 rounded-full bg-red-50 border border-red-100 text-[11px] font-medium text-red-700 hover:bg-red-100"
                        title={t.removeBlacklist}
                      >
                        {league} ×
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 px-1">
                <input 
                  type="checkbox"
                  id="global-redcard"
                  checked={config.requireRedCardForOpponent}
                  onChange={(e) => setConfig({...config, requireRedCardForOpponent: e.target.checked})}
                  className="w-4 h-4 text-indigo-600 rounded border-slate-300"
                />
                <label htmlFor="global-redcard" className="text-xs text-slate-600 font-medium">
                  {t.redCard}
                </label>
              </div>

              {/* HDP Matrix */}
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {HDP_LIST.map(hdp => {
                  const key = hdp.toString();
                  const setting = config.hdpMatrix[key];
                  return (
                    <div key={key} className={cn(
                      "p-3 rounded-xl border transition-all",
                      setting.enabled ? "bg-white border-indigo-100 shadow-sm" : "bg-slate-50 border-slate-100 opacity-60"
                    )}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <input 
                            type="checkbox"
                            checked={setting.enabled}
                            onChange={(e) => {
                              const newMatrix = { ...config.hdpMatrix };
                              newMatrix[key].enabled = e.target.checked;
                              setConfig({ ...config, hdpMatrix: newMatrix });
                            }}
                            className="w-4 h-4 text-indigo-600 rounded border-slate-300"
                          />
                          <span className="text-sm font-bold text-slate-700">-{hdp}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="text-[10px] text-slate-400 font-bold uppercase">{t.trailing}</label>
                          <input 
                            type="number"
                            value={setting.trailingGoals}
                            onChange={(e) => {
                              const newMatrix = { ...config.hdpMatrix };
                              newMatrix[key].trailingGoals = parseInt(e.target.value);
                              setConfig({ ...config, hdpMatrix: newMatrix });
                            }}
                            className="w-12 bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-xs text-center"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input 
                          type="checkbox"
                          id={`allow-score-${key}`}
                          checked={setting.allowFavoriteToScore}
                          onChange={(e) => {
                            const newMatrix = { ...config.hdpMatrix };
                            newMatrix[key].allowFavoriteToScore = e.target.checked;
                            setConfig({ ...config, hdpMatrix: newMatrix });
                          }}
                          className="w-3 h-3 text-indigo-600 rounded border-slate-300"
                        />
                        <label htmlFor={`allow-score-${key}`} className="text-[10px] text-slate-500 font-medium">
                          {t.allowFavToScore}
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Data Table or Analysis */}
        <div className="lg:col-span-8 space-y-6">
          
          {activeTab === 'backtest' ? (
          <div ref={detailsCardRef} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 bg-slate-50/50 space-y-4">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <Filter className="w-5 h-5 text-indigo-600 shrink-0" />
                      <h2 className="text-lg font-semibold whitespace-nowrap">{t.backtest}</h2>
                      <div className="flex items-center gap-2 flex-none">
                      <button
                        type="button"
                        onClick={() => setResultOutcomeFilter((current) => current === 'win' ? 'all' : 'win')}
                        className={cn(
                          "text-[10px] px-2 py-1 rounded font-bold whitespace-nowrap border transition-colors",
                          resultOutcomeFilter === 'win'
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-emerald-100 text-emerald-700 border-emerald-100 hover:bg-emerald-200"
                        )}
                      >
                        {t.wins}: {stats.wins}
                      </button>
                      <button
                        type="button"
                        onClick={() => setResultOutcomeFilter((current) => current === 'loss' ? 'all' : 'loss')}
                        className={cn(
                          "text-[10px] px-2 py-1 rounded font-bold whitespace-nowrap border transition-colors",
                          resultOutcomeFilter === 'loss'
                            ? "bg-red-600 text-white border-red-600"
                            : "bg-red-100 text-red-700 border-red-100 hover:bg-red-200"
                        )}
                      >
                        {t.losses}: {stats.losses}
                      </button>
                      </div>
                    </div>
                  <div className="flex items-center gap-2 flex-none">
                    {results.length > 0 && (
                      <button 
                        onClick={handleExportCSV}
                        className="flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-bold hover:bg-emerald-100 transition-colors border border-emerald-100 whitespace-nowrap"
                      >
                        <Download className="w-3 h-3" />
                        {t.export}
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Status Filter */}
                  <div className="flex bg-slate-200/50 p-0.5 rounded-lg">
                    {(['all', 'triggered', 'not_triggered'] as const).map(s => (
                      <button
                        key={s}
                        onClick={() => setFilterStatus(s)}
                        className={cn(
                          "px-3 py-1 rounded-md text-[10px] font-bold transition-all",
                          filterStatus === s ? "bg-white shadow-sm text-indigo-600" : "text-slate-500 hover:text-slate-700"
                        )}
                      >
                        {s === 'all' ? t.all : 
                         s === 'triggered' ? t.triggeredFilter : 
                         t.notTriggeredFilter}
                      </button>
                    ))}
                  </div>

                  <select
                    value={selectedCountry}
                    onChange={(e) => setSelectedCountry(e.target.value)}
                    className="w-[124px] flex-none bg-white border border-slate-200 rounded-lg px-3 py-1 text-[10px] font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="all">{t.allCountries}</option>
                    {availableCountries.filter((country) => country !== 'all').map((country) => (
                      <option key={country} value={country}>
                        {getCountryDisplayName(country, lang)}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedLeague}
                    onChange={(e) => setSelectedLeague(e.target.value)}
                    className="w-[188px] flex-none bg-white border border-slate-200 rounded-lg px-3 py-1 text-[10px] font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="all">{t.allLeagues}</option>
                    {availableLeagues.filter((league) => league !== 'all').map((league) => (
                      <option key={league} value={league}>
                        {league}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedSeason}
                    onChange={(e) => setSelectedSeason(e.target.value)}
                    className="w-[124px] flex-none bg-white border border-slate-200 rounded-lg px-3 py-1 text-[10px] font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="all">{t.allSeasons}</option>
                    {availableSeasons.filter((season) => season !== 'all').map((season) => (
                      <option key={season} value={season}>{season}</option>
                    ))}
                  </select>

                  <select
                    value={selectedLeagueLevel}
                    onChange={(e) => setSelectedLeagueLevel(e.target.value)}
                    className="w-[124px] flex-none bg-white border border-slate-200 rounded-lg px-3 py-1 text-[10px] font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="all">{t.allLeagueLevels}</option>
                    {availableLeagueLevels.filter((level) => level !== 'all').map((level) => (
                      <option key={level} value={level}>
                        {getLeagueLevelDisplayName(level as LeagueLevelKey, lang)}
                      </option>
                    ))}
                  </select>

                </div>
              </div>

              <div className="overflow-x-auto">
                {filteredResults.length > visibleResults.length && (
                  <div className="px-4 py-2 text-[11px] text-slate-500 border-b border-slate-100 bg-amber-50/60">
                    {focusedStreakType
                      ? (
                        lang === 'zh'
                          ? `当前已定位到${focusedStreakType === 'win' ? '最大连胜' : '最大连亏'}附近记录，展示 ${visibleResults.length} 条上下文。`
                          : `Jumped to the ${focusedStreakType === 'win' ? 'max win streak' : 'max loss streak'} context, showing ${visibleResults.length} nearby rows.`
                      )
                      : (
                        lang === 'zh'
                          ? `${t.showingRows} ${visibleResults.length} 条结果，导出 CSV 仍包含全部 ${filteredResults.length} 条。`
                          : `${t.showingRows} ${visibleResults.length} results. Export CSV still includes all ${filteredResults.length} rows.`
                      )}
                  </div>
                )}
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                      <th className="px-4 py-3 whitespace-nowrap text-left">{t.match}</th>
                      <th className="px-4 py-3 whitespace-nowrap text-center">{t.openingOu} & {t.openingAh}</th>
                      <th className="px-4 py-3 whitespace-nowrap text-center">{t.trigger}</th>
                      <th className="px-4 py-3 whitespace-nowrap text-center">{t.result}</th>
                      <th className="px-4 py-3 whitespace-nowrap text-center">{t.status}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredResults.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="px-6 py-12 text-center text-slate-400">
                          <div className="flex flex-col items-center gap-2">
                            <AlertCircle className="w-8 h-8 opacity-20" />
                            <p>{t.noResults}</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      visibleResults.map((res, idx) => (
                        (() => {
                          const isFocusedRow = focusedStreakKeySet.has(buildMatchKey(res.match));
                          return (
                        <tr key={idx} className={cn(
                          "hover:bg-slate-50 transition-colors",
                          isFocusedRow ? "bg-amber-50 ring-1 ring-inset ring-amber-200" : "",
                          res.isTriggered ? "bg-indigo-50/30" : "opacity-60"
                        )}>
                          <td className="px-4 py-3 text-left">
                            <div className="flex flex-col gap-0.5">
                              <div className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider whitespace-nowrap">
                                {getMatchLeagueHeading(res.match, lang)}
                              </div>
                              <div className="text-[10px] text-slate-500 font-medium whitespace-nowrap">
                                {res.match.date_GMT}
                              </div>
                              <div className="text-[10px] font-semibold text-amber-600 whitespace-nowrap">
                                {getStrategyTypeLabel(res.strategyType, lang)}
                              </div>
                              <div className="font-medium text-sm text-slate-800 whitespace-nowrap">
                                {res.match.home_team_name} <span className="text-slate-400 font-normal mx-1">vs</span> {res.match.away_team_name}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <div className="flex flex-col items-center gap-1.5">
                              <div className="text-[10px] font-mono text-slate-500 whitespace-nowrap tracking-tight">
                                {getOpeningOddsSummary(res.match)}
                              </div>
                              <span className="text-[11px] font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-700 whitespace-nowrap inline-block">
                                {getReferenceAsianSummary(res.match, lang, config.asianReference)}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center whitespace-nowrap">
                            {res.isTriggered ? (
                              <div className="flex flex-col items-center gap-1">
                                <div className="text-[11px] font-bold text-indigo-600 flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> {res.triggerTime}'
                                </div>
                                <span className="text-[10px] font-medium text-slate-500">
                                  {t.qualifyTime} {res.qualifyTime}'
                                </span>
                                <span className="text-[11px] font-mono font-bold text-slate-700">
                                  {res.scoreAtTrigger.home}-{res.scoreAtTrigger.away}
                                </span>
                                <span className="text-[10px] font-medium text-slate-500">
                                  {t.stateDurationLabel} {res.trailingDuration}m
                                </span>
                                <span className="text-[10px] font-medium text-emerald-600">
                                  {res.targetLine} @ {res.entryOdds ?? '-'}
                                </span>
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-300">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center whitespace-nowrap">
                            <div className="flex flex-col items-center gap-0.5">
                              {res.lateGoalTime ? (
                                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 rounded">
                                  {res.lateGoalTime}'
                                </span>
                              ) : (
                                <span className="h-[18px]"></span>
                              )}
                              <div className="text-sm font-bold text-slate-800">
                                {res.finalScore.home} - {res.finalScore.away}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center whitespace-nowrap">
                            {res.isTriggered ? (
                              res.isWin ? (
                                <div className="flex items-center justify-center gap-1 text-emerald-600 font-bold text-[11px]">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> {t.wins}
                                </div>
                              ) : (
                                <div className="flex items-center justify-center gap-1 text-red-600 font-bold text-[11px]">
                                  <XCircle className="w-3.5 h-3.5" /> {t.losses}
                                </div>
                              )
                            ) : (
                              <span className="text-[10px] text-slate-400 italic">{t.notTriggered}</span>
                            )}
                          </td>
                        </tr>
                          );
                        })()
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === 'analysis' ? (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                      <Zap className="w-6 h-6 text-amber-500" />
                      {t.valueInsights}
                    </h2>
                    <p className="text-sm text-slate-500 mt-2">
                      {t.analysisUsesCurrentResults}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 shrink-0">
                    <div className="bg-slate-50 rounded-xl border border-slate-100 px-4 py-3 text-center min-w-[120px]">
                      <div className="text-[11px] text-slate-500 font-bold">{t.triggered}</div>
                      <div className="text-xl font-semibold text-slate-800 mt-1">{analysisSourceResults.length}</div>
                    </div>
                    <div className="bg-slate-50 rounded-xl border border-slate-100 px-4 py-3 text-center min-w-[120px]">
                      <div className="text-[11px] text-slate-500 font-bold">{t.blacklistTitle}</div>
                      <div className="text-xl font-semibold text-red-600 mt-1">{(config.leagueBlacklist ?? []).length}</div>
                    </div>
                  </div>
                </div>

                {analysisSourceResults.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 text-sm text-slate-500">
                    {t.analysisNeedsRun}
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      <div className="bg-slate-50 rounded-2xl border border-slate-100 p-5 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-base font-semibold text-slate-800">{t.blacklistTitle}</h3>
                          <span className="text-[11px] font-bold text-slate-500">{t.blacklistCandidate}</span>
                        </div>
                        {(config.leagueBlacklist ?? []).length === 0 ? (
                          <div className="text-sm text-slate-400">{t.blacklistEmpty}</div>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {(config.leagueBlacklist ?? []).map((league) => (
                              <button
                                key={`analysis-blacklist-${league}`}
                                type="button"
                                onClick={() => handleRemoveLeagueFromBlacklist(league)}
                                className="px-2.5 py-1 rounded-full bg-red-50 border border-red-100 text-[12px] font-medium text-red-700 hover:bg-red-100"
                              >
                                {league} ×
                              </button>
                            ))}
                          </div>
                        )}
                        <div className="pt-2 border-t border-slate-200">
                          <div className="text-[11px] font-bold text-slate-500 mb-3">{t.blacklistCandidate}</div>
                          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                            {blacklistCandidates.slice(0, 15).map((row) => {
                              const blacklisted = (config.leagueBlacklist ?? []).includes(row.label);
                              return (
                                <div key={`candidate-${row.label}`} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2">
                                  <div className="min-w-0">
                                    <div className="text-sm font-medium text-slate-800 truncate">{row.label}</div>
                                    <div className="text-[11px] text-slate-500">
                                      {t.sample} {row.sample} · {t.roi} {row.roi.toFixed(2)}% · {t.profit} {row.netProfit.toFixed(2)}
                                    </div>
                                  </div>
                                  {blacklisted ? (
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveLeagueFromBlacklist(row.label)}
                                      className="shrink-0 text-[11px] font-bold px-2 py-1 rounded border border-red-200 text-red-600 bg-red-50 hover:bg-red-100"
                                    >
                                      {t.removeBlacklist}
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleAddLeagueToBlacklist(row.label)}
                                      className="shrink-0 text-[11px] font-bold px-2 py-1 rounded border border-slate-200 text-slate-700 bg-white hover:bg-slate-100"
                                    >
                                      {t.addBlacklist}
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {renderAnalysisTable(
                        lang === 'zh' ? '联赛表现（最差优先）' : 'League Performance (Worst First)',
                        analysisLeagueRows,
                        {
                          sortHint: lang === 'zh' ? '按 ROI 从低到高排序，方便直接找黑名单。' : 'Sorted by lowest ROI first to surface blacklist candidates.',
                          limit: 15,
                          showBlacklistAction: true,
                        }
                      )}
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      {renderAnalysisTable(lang === 'zh' ? '国家维度' : 'Countries', analysisCountryRows, {
                        sortHint: lang === 'zh' ? '按 ROI 从低到高排序，辅助判断是否为国家层面失效。' : 'Sorted by lowest ROI first to surface country-level weakness.',
                        limit: 12,
                      })}
                      {renderAnalysisTable(lang === 'zh' ? '联赛级别维度' : 'League Levels', analysisLeagueLevelRows, {
                        sortHint: lang === 'zh' ? '看一级/二级/低级/杯赛哪类在拖后腿。' : 'Check whether top/second/lower/cup segments are underperforming.',
                        limit: 8,
                      })}
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      {renderAnalysisTable(lang === 'zh' ? '下注比分维度' : 'Entry Score', analysisEntryScoreRows, {
                        sortHint: lang === 'zh' ? '按 ROI 从高到低排序，适合判断哪些比分最该重点调参。' : 'Sorted by highest ROI first to highlight the best entry scores.',
                        limit: 12,
                      })}
                      {renderAnalysisTable(lang === 'zh' ? '0-0 维度' : '0-0 Dimension', analysisZeroZeroRows, {
                        sortHint: lang === 'zh' ? '快速比较 0-0 与非 0-0。' : 'Quick comparison between 0-0 and non-0-0.',
                        limit: 4,
                      })}
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      {renderAnalysisTable(lang === 'zh' ? '下注分钟区间' : 'Entry Minute Buckets', analysisEntryMinuteRows, {
                        sortHint: lang === 'zh' ? '找最稳定和最拖后腿的入场分钟段。' : 'Find the best and worst entry minute windows.',
                        limit: 8,
                      })}
                      {renderAnalysisTable(lang === 'zh' ? '开盘大小球区间' : 'Opening O/U Buckets', analysisOpeningOuRows, {
                        sortHint: lang === 'zh' ? '筛选赛前高进球先验比赛。' : 'Filters by pre-match total-goals prior.',
                        limit: 8,
                      })}
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                      {renderAnalysisTable(lang === 'zh' ? '开盘亚盘深浅' : 'Opening AH Depth', analysisOpeningAsianRows, {
                        sortHint: lang === 'zh' ? '看强弱差结构是否在拖后腿。' : 'Check whether pre-match strength gaps are underperforming.',
                        limit: 6,
                      })}
                      {renderAnalysisTable(lang === 'zh' ? '下注盘口区间' : 'Entry Line Buckets', analysisEntryLineRows, {
                        sortHint: lang === 'zh' ? '看哪些绝杀盘口线本身在亏钱。' : 'Shows which killshot lines underperform.',
                        limit: 6,
                      })}
                      {renderAnalysisTable(lang === 'zh' ? '下注赔率区间' : 'Entry Odds Buckets', analysisEntryOddsRows, {
                        sortHint: lang === 'zh' ? '找当前价格甜区。' : 'Find the pricing sweet spot.',
                        limit: 6,
                      })}
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                      {renderAnalysisTable(lang === 'zh' ? '相对开盘水位变化' : 'Odds Delta vs Opening', analysisOddsDeltaRows, {
                        sortHint: lang === 'zh' ? '判断当前赔率是否已经被市场压坏。' : 'Shows whether the current price has already been compressed by the market.',
                        limit: 6,
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Target className="w-6 h-6 text-indigo-600" />
                {lang === 'zh' ? '亚盘反推计算器' : 'HDP Inferrer Calculator'}
              </h2>
              <div className="grid grid-cols-3 gap-6 mb-8">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Home (1)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={calcOdds.home}
                    onChange={(e) => setCalcOdds({...calcOdds, home: parseFloat(e.target.value)})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Draw (X)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={calcOdds.draw}
                    onChange={(e) => setCalcOdds({...calcOdds, draw: parseFloat(e.target.value)})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Away (2)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={calcOdds.away}
                    onChange={(e) => setCalcOdds({...calcOdds, away: parseFloat(e.target.value)})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-bold"
                  />
                </div>
              </div>
              <div className="p-8 bg-indigo-600 rounded-3xl text-white flex flex-col items-center justify-center gap-2 shadow-xl shadow-indigo-200">
                <p className="text-indigo-200 text-sm font-bold uppercase tracking-widest">{t.calcResult}</p>
                <p className="text-5xl font-black tracking-tighter">{calcResult.text}</p>
                <p className="text-indigo-200 text-xs mt-2 opacity-60">Value: {calcResult.hdp}</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
