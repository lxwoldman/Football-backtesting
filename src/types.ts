export interface MatchData {
  timestamp: number;
  date_GMT: string;
  home_team_name: string;
  away_team_name: string;
  home_team_goal_count: number;
  away_team_goal_count: number;
  home_team_goal_timings: string;
  away_team_goal_timings: string;
  odds_ft_home_team_win: number;
  odds_ft_draw: number;
  odds_ft_away_team_win: number;
  home_team_shots: number;
  away_team_shots: number;
  team_a_xg: number;
  team_b_xg: number;
  home_team_red_cards: number;
  away_team_red_cards: number;
  league?: string;
  country?: string;
  league_level?: string;
  league_level_key?: string;
  year?: string | number;
  season?: string;
  source_season?: string;
  league_name_zh?: string;
  source_league_name?: string;
  titan_match_id?: number;
  has_pinnacle?: boolean;
  titan_page_date?: string;
  pinnacle_asian_rows?: Array<unknown>;
  pinnacle_overunder_rows?: Array<unknown>;
  pinnacle_asian_company?: Record<string, unknown> | null;
  pinnacle_overunder_company?: Record<string, unknown> | null;
  titan_goal_events?: Array<unknown>;
  opening_asian_line?: string;
  opening_asian_home_odds?: number;
  opening_asian_away_odds?: number;
  closing_asian_line?: string;
  closing_asian_home_odds?: number;
  closing_asian_away_odds?: number;
  opening_ou_line?: string;
  opening_ou_over_odds?: number;
  opening_ou_under_odds?: number;
  closing_ou_line?: string;
  closing_ou_over_odds?: number;
  closing_ou_under_odds?: number;
  // Inferred fields
  inferred_hdp: number;
  inferred_hdp_text: string;
}

export interface HdpStrategySetting {
  enabled: boolean;
  trailingGoals: number;
  allowFavoriteToScore: boolean; // "突破强队强制0球"
}

export type StrategyMode = 'trailing' | 'leading';

export interface ZeroZeroFilterConfig {
  enabled: boolean;
  entryMinuteRange: [number, number];
  minOpeningOu?: number;
  maxAllowedDropFromOpen?: number;
}

export interface StrategyConfig {
  hdpMatrix: Record<string, HdpStrategySetting>; // Key is HDP string like "-1.25"
  enableTrailingStrategy?: boolean;
  enableLeadingStrategy?: boolean;
  leadingMaxGoals?: number;
  leagueBlacklist?: string[];
  requireRedCardForOpponent?: boolean;
  trailingDurationRange?: [number, number]; // [min, max] minutes since falling behind
  resetTrailingDurationOnFavoriteGoal?: boolean;
  entryOddsRange?: [number, number];
  asianReference?: 'opening' | 'closing';
  zeroZeroFilter?: ZeroZeroFilterConfig;
}

export interface StrategyPreset {
  id: string;
  name: string;
  config: StrategyConfig;
  createdAt: string;
  updatedAt: string;
}

export type Language = 'zh' | 'en';

export interface BacktestResult {
  match: MatchData;
  strategyType: StrategyMode;
  isTriggered: boolean;
  isWin: boolean;
  triggerTime: number;
  qualifyTime: number;
  scoreAtTrigger: { home: number; away: number };
  finalScore: { home: number; away: number };
  trailingDuration?: number; // Minutes since falling behind
  lateGoalTime?: number; // Minute of the first goal after trigger
  entryOdds?: number;
  targetLine?: string;
}

export interface GoalEvent {
  minute: number;
  team: 'home' | 'away';
}
