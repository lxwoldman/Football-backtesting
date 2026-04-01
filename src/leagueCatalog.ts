export type LeagueLevelKey = 'top' | 'second' | 'lower' | 'cup' | 'continental' | 'friendly' | 'other';

export interface LeagueCatalogEntry {
  countryKey: string;
  countryZh: string;
  countryEn: string;
  leagueZh: string;
  leagueEn: string;
  levelKey: LeagueLevelKey;
}

const COUNTRY_CATALOG: Record<string, { zh: string; en: string }> = {
  albania: { zh: '阿尔巴尼亚', en: 'Albania' },
  algeria: { zh: '阿尔及利亚', en: 'Algeria' },
  andorra: { zh: '安道尔', en: 'Andorra' },
  argentina: { zh: '阿根廷', en: 'Argentina' },
  armenia: { zh: '亚美尼亚', en: 'Armenia' },
  asia: { zh: '亚洲', en: 'Asia' },
  australia: { zh: '澳大利亚', en: 'Australia' },
  austria: { zh: '奥地利', en: 'Austria' },
  azerbaijan: { zh: '阿塞拜疆', en: 'Azerbaijan' },
  bahrain: { zh: '巴林', en: 'Bahrain' },
  bangladesh: { zh: '孟加拉国', en: 'Bangladesh' },
  belarus: { zh: '白俄罗斯', en: 'Belarus' },
  belgium: { zh: '比利时', en: 'Belgium' },
  bolivia: { zh: '玻利维亚', en: 'Bolivia' },
  bosnia: { zh: '波黑', en: 'Bosnia and Herzegovina' },
  brazil: { zh: '巴西', en: 'Brazil' },
  bulgaria: { zh: '保加利亚', en: 'Bulgaria' },
  canada: { zh: '加拿大', en: 'Canada' },
  chile: { zh: '智利', en: 'Chile' },
  china: { zh: '中国', en: 'China' },
  colombia: { zh: '哥伦比亚', en: 'Colombia' },
  croatia: { zh: '克罗地亚', en: 'Croatia' },
  cyprus: { zh: '塞浦路斯', en: 'Cyprus' },
  czech: { zh: '捷克', en: 'Czech Republic' },
  denmark: { zh: '丹麦', en: 'Denmark' },
  ecuador: { zh: '厄瓜多尔', en: 'Ecuador' },
  egypt: { zh: '埃及', en: 'Egypt' },
  'el-salvador': { zh: '萨尔瓦多', en: 'El Salvador' },
  england: { zh: '英格兰', en: 'England' },
  estonia: { zh: '爱沙尼亚', en: 'Estonia' },
  europe: { zh: '欧洲', en: 'Europe' },
  africa: { zh: '非洲', en: 'Africa' },
  finland: { zh: '芬兰', en: 'Finland' },
  france: { zh: '法国', en: 'France' },
  germany: { zh: '德国', en: 'Germany' },
  greece: { zh: '希腊', en: 'Greece' },
  guatemala: { zh: '危地马拉', en: 'Guatemala' },
  'hong-kong': { zh: '中国香港', en: 'Hong Kong' },
  honduras: { zh: '洪都拉斯', en: 'Honduras' },
  hungary: { zh: '匈牙利', en: 'Hungary' },
  iceland: { zh: '冰岛', en: 'Iceland' },
  india: { zh: '印度', en: 'India' },
  indonesia: { zh: '印度尼西亚', en: 'Indonesia' },
  iran: { zh: '伊朗', en: 'Iran' },
  israel: { zh: '以色列', en: 'Israel' },
  italy: { zh: '意大利', en: 'Italy' },
  japan: { zh: '日本', en: 'Japan' },
  jordan: { zh: '约旦', en: 'Jordan' },
  jamaica: { zh: '牙买加', en: 'Jamaica' },
  kazakhstan: { zh: '哈萨克斯坦', en: 'Kazakhstan' },
  kenya: { zh: '肯尼亚', en: 'Kenya' },
  kuwait: { zh: '科威特', en: 'Kuwait' },
  lithuania: { zh: '立陶宛', en: 'Lithuania' },
  latvia: { zh: '拉脱维亚', en: 'Latvia' },
  malaysia: { zh: '马来西亚', en: 'Malaysia' },
  malta: { zh: '马耳他', en: 'Malta' },
  mexico: { zh: '墨西哥', en: 'Mexico' },
  morocco: { zh: '摩洛哥', en: 'Morocco' },
  myanmar: { zh: '缅甸', en: 'Myanmar' },
  netherlands: { zh: '荷兰', en: 'Netherlands' },
  nicaragua: { zh: '尼加拉瓜', en: 'Nicaragua' },
  'north-america': { zh: '中北美洲', en: 'North America' },
  'north-macedonia': { zh: '北马其顿', en: 'North Macedonia' },
  'northern-ireland': { zh: '北爱尔兰', en: 'Northern Ireland' },
  norway: { zh: '挪威', en: 'Norway' },
  nigeria: { zh: '尼日利亚', en: 'Nigeria' },
  'new-zealand': { zh: '新西兰', en: 'New Zealand' },
  oman: { zh: '阿曼', en: 'Oman' },
  paraguay: { zh: '巴拉圭', en: 'Paraguay' },
  peru: { zh: '秘鲁', en: 'Peru' },
  poland: { zh: '波兰', en: 'Poland' },
  portugal: { zh: '葡萄牙', en: 'Portugal' },
  qatar: { zh: '卡塔尔', en: 'Qatar' },
  'republic-of-ireland': { zh: '爱尔兰', en: 'Republic of Ireland' },
  romania: { zh: '罗马尼亚', en: 'Romania' },
  russia: { zh: '俄罗斯', en: 'Russia' },
  'saudi-arabia': { zh: '沙特阿拉伯', en: 'Saudi Arabia' },
  scotland: { zh: '苏格兰', en: 'Scotland' },
  serbia: { zh: '塞尔维亚', en: 'Serbia' },
  singapore: { zh: '新加坡', en: 'Singapore' },
  slovakia: { zh: '斯洛伐克', en: 'Slovakia' },
  slovenia: { zh: '斯洛文尼亚', en: 'Slovenia' },
  'south-africa': { zh: '南非', en: 'South Africa' },
  'south-america': { zh: '南美洲', en: 'South America' },
  'south-korea': { zh: '韩国', en: 'South Korea' },
  spain: { zh: '西班牙', en: 'Spain' },
  sweden: { zh: '瑞典', en: 'Sweden' },
  switzerland: { zh: '瑞士', en: 'Switzerland' },
  thailand: { zh: '泰国', en: 'Thailand' },
  tunisia: { zh: '突尼斯', en: 'Tunisia' },
  turkey: { zh: '土耳其', en: 'Turkey' },
  uae: { zh: '阿联酋', en: 'UAE' },
  ukraine: { zh: '乌克兰', en: 'Ukraine' },
  uruguay: { zh: '乌拉圭', en: 'Uruguay' },
  usa: { zh: '美国', en: 'USA' },
  uzbekistan: { zh: '乌兹别克斯坦', en: 'Uzbekistan' },
  venezuela: { zh: '委内瑞拉', en: 'Venezuela' },
  vietnam: { zh: '越南', en: 'Vietnam' },
  wales: { zh: '威尔士', en: 'Wales' },
  world: { zh: '国际', en: 'World' },
  georgia: { zh: '格鲁吉亚', en: 'Georgia' },
  'costa-rica': { zh: '哥斯达黎加', en: 'Costa Rica' },
  montenegro: { zh: '黑山', en: 'Montenegro' },
};

const LEVEL_LABELS = {
  zh: {
    top: '一级联赛',
    second: '二级联赛',
    lower: '低级联赛',
    cup: '杯赛',
    continental: '洲际赛事',
    friendly: '友谊赛',
    other: '其他赛事',
  },
  en: {
    top: 'Top Tier',
    second: 'Second Tier',
    lower: 'Lower Tier',
    cup: 'Cup',
    continental: 'Continental',
    friendly: 'Friendly',
    other: 'Other',
  },
} as const;

const LEAGUE_CATALOG: Record<string, Omit<LeagueCatalogEntry, 'countryZh' | 'countryEn'>> = {
  'albania-superliga': { countryKey: 'albania', leagueZh: '阿尔巴尼亚超级联赛', leagueEn: 'Superliga', levelKey: 'top' },
  'algeria-ligue-1': { countryKey: 'algeria', leagueZh: '阿甲', leagueEn: 'Ligue 1', levelKey: 'top' },
  'algeria-ligue-2': { countryKey: 'algeria', leagueZh: '阿尔及利亚乙级联赛', leagueEn: 'Ligue 2', levelKey: 'second' },
  'andorra-primera-divisio': { countryKey: 'andorra', leagueZh: '安道尔甲级联赛', leagueEn: 'Primera Divisio', levelKey: 'top' },
  'argentina-prim-b-nacional': { countryKey: 'argentina', leagueZh: '阿根廷乙级联赛', leagueEn: 'Prim B Nacional', levelKey: 'second' },
  'argentina-primera-division': { countryKey: 'argentina', leagueZh: '阿根廷甲级联赛', leagueEn: 'Primera Division', levelKey: 'top' },
  'armenia-armenian-premier-league': { countryKey: 'armenia', leagueZh: '亚美尼亚超级联赛', leagueEn: 'Armenian Premier League', levelKey: 'top' },
  'asia-afc-champions-league': { countryKey: 'asia', leagueZh: '亚冠联赛', leagueEn: 'AFC Champions League', levelKey: 'continental' },
  'asia-afc-cup': { countryKey: 'asia', leagueZh: '亚足联杯', leagueEn: 'AFC Cup', levelKey: 'continental' },
  'asia-afc-womens-champions-league': { countryKey: 'asia', leagueZh: '亚女冠杯', leagueEn: "AFC Women's Champions League", levelKey: 'continental' },
  'australia-a-league': { countryKey: 'australia', leagueZh: '澳超', leagueEn: 'A-League', levelKey: 'top' },
  'australia-new-south-wales-npl': { countryKey: 'australia', leagueZh: '澳大利亚新南威尔士州NPL', leagueEn: 'New South Wales NPL', levelKey: 'lower' },
  'australia-northern-nsw-npl': { countryKey: 'australia', leagueZh: '澳大利亚北新南威尔士州NPL', leagueEn: 'Northern NSW NPL', levelKey: 'lower' },
  'australia-queensland-npl': { countryKey: 'australia', leagueZh: '澳大利亚昆士兰州NPL', leagueEn: 'Queensland NPL', levelKey: 'lower' },
  'australia-queensland-premier-league': { countryKey: 'australia', leagueZh: '澳大利亚昆士兰超级联赛', leagueEn: 'Queensland Premier League', levelKey: 'lower' },
  'austria-2-liga': { countryKey: 'austria', leagueZh: '奥乙', leagueEn: '2. Liga', levelKey: 'second' },
  'austria-bundesliga': { countryKey: 'austria', leagueZh: '奥甲', leagueEn: 'Bundesliga', levelKey: 'top' },
  'azerbaijan-premyer-liqas': { countryKey: 'azerbaijan', leagueZh: '阿塞拜疆超级联赛', leagueEn: 'Premyer Liqasi', levelKey: 'top' },
  'azerbaijan-premyer-liqasi': { countryKey: 'azerbaijan', leagueZh: '阿塞拜疆超级联赛', leagueEn: 'Premyer Liqasi', levelKey: 'top' },
  'bahrain-bahraini-premier-league': { countryKey: 'bahrain', leagueZh: '巴林超级联赛', leagueEn: 'Bahraini Premier League', levelKey: 'top' },
  'bangladesh-bangladesh-football-premier-league': { countryKey: 'bangladesh', leagueZh: '孟加拉超级联赛', leagueEn: 'Bangladesh Football Premier League', levelKey: 'top' },
  'belarus-belarusian-cup': { countryKey: 'belarus', leagueZh: '白俄罗斯杯', leagueEn: 'Belarusian Cup', levelKey: 'cup' },
  'belarus-first-league': { countryKey: 'belarus', leagueZh: '白俄甲', leagueEn: 'First League', levelKey: 'second' },
  'belarus-vysheyshaya-liga': { countryKey: 'belarus', leagueZh: '白俄超', leagueEn: 'Vysheyshaya Liga', levelKey: 'top' },
  'belgium-first-division-b': { countryKey: 'belgium', leagueZh: '比乙', leagueEn: 'First Division B', levelKey: 'second' },
  'belgium-pro-league': { countryKey: 'belgium', leagueZh: '比甲', leagueEn: 'Pro League', levelKey: 'top' },
  'bolivia-lfpb': { countryKey: 'bolivia', leagueZh: '玻利维亚甲级联赛', leagueEn: 'LFPB', levelKey: 'top' },
  'bosnia-and-herzegovina-premier-league-of-bosnia': { countryKey: 'bosnia', leagueZh: '波黑超级联赛', leagueEn: 'Premier League of Bosnia', levelKey: 'top' },
  'brazil-serie-a': { countryKey: 'brazil', leagueZh: '巴甲', leagueEn: 'Serie A', levelKey: 'top' },
  'brazil-serie-b': { countryKey: 'brazil', leagueZh: '巴乙', leagueEn: 'Serie B', levelKey: 'second' },
  'brazil-serie-c': { countryKey: 'brazil', leagueZh: '巴丙', leagueEn: 'Serie C', levelKey: 'lower' },
  'bulgaria-first-league': { countryKey: 'bulgaria', leagueZh: '保甲', leagueEn: 'First League', levelKey: 'top' },
  'bulgaria-second-league': { countryKey: 'bulgaria', leagueZh: '保乙', leagueEn: 'Second League', levelKey: 'second' },
  'chile-primera-division': { countryKey: 'chile', leagueZh: '智利甲', leagueEn: 'Primera Division', levelKey: 'top' },
  'chile-segunda-division': { countryKey: 'chile', leagueZh: '智利乙', leagueEn: 'Segunda Division', levelKey: 'second' },
  'china-china-league-one': { countryKey: 'china', leagueZh: '中甲', leagueEn: 'China League One', levelKey: 'second' },
  'china-chinese-super-league': { countryKey: 'china', leagueZh: '中国超级联赛', leagueEn: 'Chinese Super League', levelKey: 'top' },
  'colombia-categoria-primera-a': { countryKey: 'colombia', leagueZh: '哥伦比亚甲级联赛', leagueEn: 'Categoria Primera A', levelKey: 'top' },
  'croatia-prva-hnl': { countryKey: 'croatia', leagueZh: '克罗地亚甲级联赛', leagueEn: 'Prva HNL', levelKey: 'top' },
  'croatia-second-nl': { countryKey: 'croatia', leagueZh: '克罗地亚乙级联赛', leagueEn: 'Second NL', levelKey: 'second' },
  'cyprus-first-division': { countryKey: 'cyprus', leagueZh: '塞浦路斯甲级联赛', leagueEn: 'First Division', levelKey: 'top' },
  'czech-republic-first-league': { countryKey: 'czech', leagueZh: '捷克甲级联赛', leagueEn: 'First League', levelKey: 'top' },
  'czech-republic-fnl': { countryKey: 'czech', leagueZh: '捷克乙级联赛', leagueEn: 'FNL', levelKey: 'second' },
  'denmark-1st-division': { countryKey: 'denmark', leagueZh: '丹甲', leagueEn: '1st Division', levelKey: 'second' },
  'denmark-superliga': { countryKey: 'denmark', leagueZh: '丹超', leagueEn: 'Superliga', levelKey: 'top' },
  'ecuador-primera-categoria-serie-a': { countryKey: 'ecuador', leagueZh: '厄瓜多尔甲级联赛', leagueEn: 'Primera Categoria Serie A', levelKey: 'top' },
  'egypt-egyptian-premier-league': { countryKey: 'egypt', leagueZh: '埃及超级联赛', leagueEn: 'Egyptian Premier League', levelKey: 'top' },
  'england-championship': { countryKey: 'england', leagueZh: '英冠', leagueEn: 'Championship', levelKey: 'second' },
  'england-community-shield': { countryKey: 'england', leagueZh: '英格兰社区盾', leagueEn: 'Community Shield', levelKey: 'cup' },
  'england-efl-league-one': { countryKey: 'england', leagueZh: '英甲', leagueEn: 'EFL League One', levelKey: 'lower' },
  'england-efl-league-two': { countryKey: 'england', leagueZh: '英乙', leagueEn: 'EFL League Two', levelKey: 'lower' },
  'england-fa-cup': { countryKey: 'england', leagueZh: '英足总杯', leagueEn: 'FA Cup', levelKey: 'cup' },
  'england-league-cup': { countryKey: 'england', leagueZh: '英联杯', leagueEn: 'League Cup', levelKey: 'cup' },
  'england-national-league': { countryKey: 'england', leagueZh: '英议联', leagueEn: 'National League', levelKey: 'lower' },
  'england-national-league-north': { countryKey: 'england', leagueZh: '英议北部联赛', leagueEn: 'National League North', levelKey: 'lower' },
  'england-national-league-north-and-south': { countryKey: 'england', leagueZh: '英议北南联', leagueEn: 'National League North and South', levelKey: 'lower' },
  'england-national-league-south': { countryKey: 'england', leagueZh: '英议南部联赛', leagueEn: 'National League South', levelKey: 'lower' },
  'england-premier-league': { countryKey: 'england', leagueZh: '英超', leagueEn: 'Premier League', levelKey: 'top' },
  'estonia-meistriliiga': { countryKey: 'estonia', leagueZh: '爱沙尼亚甲级联赛', leagueEn: 'Meistriliiga', levelKey: 'top' },
  'europe-premier-league-international-cup': { countryKey: 'europe', leagueZh: '英超国际杯', leagueEn: 'Premier League International Cup', levelKey: 'continental' },
  'europe-uefa-champions-league': { countryKey: 'europe', leagueZh: '欧冠', leagueEn: 'UEFA Champions League', levelKey: 'continental' },
  'europe-uefa-u17-championship': { countryKey: 'europe', leagueZh: '欧青U17', leagueEn: 'UEFA U17 Championship', levelKey: 'continental' },
  'europe-uefa-u19-championship': { countryKey: 'europe', leagueZh: '欧青U19', leagueEn: 'UEFA U19 Championship', levelKey: 'continental' },
  'europe-uefa-europa-conference-league': { countryKey: 'europe', leagueZh: '欧协联', leagueEn: 'UEFA Europa Conference League', levelKey: 'continental' },
  'europe-uefa-europa-league': { countryKey: 'europe', leagueZh: '欧联杯', leagueEn: 'UEFA Europa League', levelKey: 'continental' },
  'europe-club-friendly': { countryKey: 'europe', leagueZh: '球会友谊', leagueEn: 'Club Friendly', levelKey: 'friendly' },
  'europe-international-friendly': { countryKey: 'world', leagueZh: '国际友谊', leagueEn: 'International Friendly', levelKey: 'friendly' },
  'finland-veikkausliiga': { countryKey: 'finland', leagueZh: '芬超', leagueEn: 'Veikkausliiga', levelKey: 'top' },
  'france-coupe-de-france': { countryKey: 'france', leagueZh: '法国杯', leagueEn: 'Coupe de France', levelKey: 'cup' },
  'france-ligue-1': { countryKey: 'france', leagueZh: '法甲', leagueEn: 'Ligue 1', levelKey: 'top' },
  'france-ligue-2': { countryKey: 'france', leagueZh: '法乙', leagueEn: 'Ligue 2', levelKey: 'second' },
  'france-national': { countryKey: 'france', leagueZh: '法丙', leagueEn: 'National', levelKey: 'lower' },
  'germany-2-bundesliga': { countryKey: 'germany', leagueZh: '德乙', leagueEn: '2. Bundesliga', levelKey: 'second' },
  'germany-3-liga': { countryKey: 'germany', leagueZh: '德丙', leagueEn: '3. Liga', levelKey: 'lower' },
  'germany-bundesliga': { countryKey: 'germany', leagueZh: '德甲', leagueEn: 'Bundesliga', levelKey: 'top' },
  'germany-dfb-pokal': { countryKey: 'germany', leagueZh: '德国杯', leagueEn: 'DFB Pokal', levelKey: 'cup' },
  'greece-super-league': { countryKey: 'greece', leagueZh: '希腊超级联赛', leagueEn: 'Super League', levelKey: 'top' },
  'greece-super-league-2': { countryKey: 'greece', leagueZh: '希腊乙级联赛', leagueEn: 'Super League 2', levelKey: 'second' },
  'hungary-nb-i': { countryKey: 'hungary', leagueZh: '匈牙利甲级联赛', leagueEn: 'NB I', levelKey: 'top' },
  'iceland-1-deild': { countryKey: 'iceland', leagueZh: '冰岛甲', leagueEn: '1. Deild', levelKey: 'second' },
  'iceland-urvalsdeild': { countryKey: 'iceland', leagueZh: '冰超', leagueEn: 'Urvalsdeild', levelKey: 'top' },
  'india-indian-super-league': { countryKey: 'india', leagueZh: '印度超级联赛', leagueEn: 'Indian Super League', levelKey: 'top' },
  'indonesia-liga-1': { countryKey: 'indonesia', leagueZh: '印尼甲级联赛', leagueEn: 'Liga 1', levelKey: 'top' },
  'iran-persian-gulf-pro-league': { countryKey: 'iran', leagueZh: '伊朗职业联赛', leagueEn: 'Persian Gulf Pro League', levelKey: 'top' },
  'israel-israeli-premier-league': { countryKey: 'israel', leagueZh: '以色列超级联赛', leagueEn: 'Israeli Premier League', levelKey: 'top' },
  'israel-liga-leumit': { countryKey: 'israel', leagueZh: '以色列甲级联赛', leagueEn: 'Liga Leumit', levelKey: 'second' },
  'italy-coppa-italia': { countryKey: 'italy', leagueZh: '意大利杯', leagueEn: 'Coppa Italia', levelKey: 'cup' },
  'italy-serie-a': { countryKey: 'italy', leagueZh: '意甲', leagueEn: 'Serie A', levelKey: 'top' },
  'italy-serie-b': { countryKey: 'italy', leagueZh: '意乙', leagueEn: 'Serie B', levelKey: 'second' },
  'japan-j1-league': { countryKey: 'japan', leagueZh: 'J1联赛', leagueEn: 'J1 League', levelKey: 'top' },
  'japan-j2-league': { countryKey: 'japan', leagueZh: 'J2联赛', leagueEn: 'J2 League', levelKey: 'second' },
  'japan-japan-football-league': { countryKey: 'japan', leagueZh: '日足联', leagueEn: 'Japan Football League', levelKey: 'lower' },
  'japan-nadeshiko-league-1': { countryKey: 'japan', leagueZh: '日职女甲', leagueEn: 'Nadeshiko League 1', levelKey: 'top' },
  'japan-we-league-short': { countryKey: 'japan', leagueZh: '日女联', leagueEn: 'Japan Women League', levelKey: 'top' },
  'japan-we-league': { countryKey: 'japan', leagueZh: '日本WE联赛', leagueEn: 'WE League', levelKey: 'top' },
  'jordan-jordanian-pro-league': { countryKey: 'jordan', leagueZh: '约旦职业联赛', leagueEn: 'Jordanian Pro League', levelKey: 'top' },
  'malaysia-super-league': { countryKey: 'malaysia', leagueZh: '马来超', leagueEn: 'Super League', levelKey: 'top' },
  'mexico-ascenso-mx': { countryKey: 'mexico', leagueZh: '墨西哥次级联赛', leagueEn: 'Ascenso MX', levelKey: 'second' },
  'mexico-liga-mx': { countryKey: 'mexico', leagueZh: '墨西哥超级联赛', leagueEn: 'Liga MX', levelKey: 'top' },
  'morocco-botola-pro': { countryKey: 'morocco', leagueZh: '摩洛哥甲级联赛', leagueEn: 'Botola Pro', levelKey: 'top' },
  'netherlands-eerste-divisie': { countryKey: 'netherlands', leagueZh: '荷乙', leagueEn: 'Eerste Divisie', levelKey: 'second' },
  'netherlands-eredivisie': { countryKey: 'netherlands', leagueZh: '荷甲', leagueEn: 'Eredivisie', levelKey: 'top' },
  'netherlands-knvb-cup': { countryKey: 'netherlands', leagueZh: '荷兰杯', leagueEn: 'KNVB Cup', levelKey: 'cup' },
  'northern-ireland-nifl-premiership': { countryKey: 'northern-ireland', leagueZh: '北爱超', leagueEn: 'NIFL Premiership', levelKey: 'top' },
  'norway-eliteserien': { countryKey: 'norway', leagueZh: '挪超', leagueEn: 'Eliteserien', levelKey: 'top' },
  'norway-first-division': { countryKey: 'norway', leagueZh: '挪甲', leagueEn: 'First Division', levelKey: 'second' },
  'paraguay-division-profesional': { countryKey: 'paraguay', leagueZh: '巴拉圭甲级联赛', leagueEn: 'Division Profesional', levelKey: 'top' },
  'peru-primera-division': { countryKey: 'peru', leagueZh: '秘鲁甲级联赛', leagueEn: 'Primera Division', levelKey: 'top' },
  'poland-1-liga': { countryKey: 'poland', leagueZh: '波兰甲', leagueEn: '1. Liga', levelKey: 'second' },
  'poland-2-liga': { countryKey: 'poland', leagueZh: '波兰乙', leagueEn: '2. Liga', levelKey: 'lower' },
  'poland-ekstraklasa': { countryKey: 'poland', leagueZh: '波兰超', leagueEn: 'Ekstraklasa', levelKey: 'top' },
  'poland-womens-ekstraliga': { countryKey: 'poland', leagueZh: '波女超', leagueEn: 'Women Ekstraliga', levelKey: 'top' },
  'portugal-liga-nos': { countryKey: 'portugal', leagueZh: '葡超', leagueEn: 'Liga NOS', levelKey: 'top' },
  'portugal-ligapro': { countryKey: 'portugal', leagueZh: '葡甲', leagueEn: 'LigaPro', levelKey: 'second' },
  'portugal-taca-de-portugal': { countryKey: 'portugal', leagueZh: '葡萄牙杯', leagueEn: 'Taca de Portugal', levelKey: 'cup' },
  'qatar-stars-league': { countryKey: 'qatar', leagueZh: '卡塔尔星联赛', leagueEn: 'Stars League', levelKey: 'top' },
  'republic-of-ireland-first-division': { countryKey: 'republic-of-ireland', leagueZh: '爱甲', leagueEn: 'First Division', levelKey: 'second' },
  'republic-of-ireland-premier-division': { countryKey: 'republic-of-ireland', leagueZh: '爱超', leagueEn: 'Premier Division', levelKey: 'top' },
  'romania-liga-i': { countryKey: 'romania', leagueZh: '罗甲', leagueEn: 'Liga I', levelKey: 'top' },
  'romania-liga-ii': { countryKey: 'romania', leagueZh: '罗乙', leagueEn: 'Liga II', levelKey: 'second' },
  'russia-russian-premier-league': { countryKey: 'russia', leagueZh: '俄超', leagueEn: 'Russian Premier League', levelKey: 'top' },
  'saudi-arabia-professional-league': { countryKey: 'saudi-arabia', leagueZh: '沙特职业联赛', leagueEn: 'Professional League', levelKey: 'top' },
  'scotland-championship': { countryKey: 'scotland', leagueZh: '苏冠', leagueEn: 'Championship', levelKey: 'second' },
  'scotland-league-one': { countryKey: 'scotland', leagueZh: '苏甲', leagueEn: 'League One', levelKey: 'lower' },
  'scotland-premiership': { countryKey: 'scotland', leagueZh: '苏超', leagueEn: 'Premiership', levelKey: 'top' },
  'serbia-superliga': { countryKey: 'serbia', leagueZh: '塞尔维亚超级联赛', leagueEn: 'SuperLiga', levelKey: 'top' },
  'singapore-sleague': { countryKey: 'singapore', leagueZh: '新加坡超级联赛', leagueEn: 'SLeague', levelKey: 'top' },
  'slovakia-2-liga': { countryKey: 'slovakia', leagueZh: '斯洛伐克乙级联赛', leagueEn: '2. Liga', levelKey: 'second' },
  'slovakia-super-liga': { countryKey: 'slovakia', leagueZh: '斯洛伐克超级联赛', leagueEn: 'Super Liga', levelKey: 'top' },
  'slovenia-2-snl': { countryKey: 'slovenia', leagueZh: '斯洛文尼亚乙级联赛', leagueEn: '2. SNL', levelKey: 'second' },
  'slovenia-prvaliga': { countryKey: 'slovenia', leagueZh: '斯洛文尼亚甲级联赛', leagueEn: 'PrvaLiga', levelKey: 'top' },
  'south-africa-premier-soccer-league': { countryKey: 'south-africa', leagueZh: '南非超级联赛', leagueEn: 'Premier Soccer League', levelKey: 'top' },
  'south-america-copa-libertadores': { countryKey: 'south-america', leagueZh: '南美解放者杯', leagueEn: 'Copa Libertadores', levelKey: 'continental' },
  'south-america-copa-sudamericana': { countryKey: 'south-america', leagueZh: '南美杯', leagueEn: 'Copa Sudamericana', levelKey: 'continental' },
  'south-korea-k-league-1': { countryKey: 'south-korea', leagueZh: 'K1联赛', leagueEn: 'K League 1', levelKey: 'top' },
  'south-korea-k-league-2': { countryKey: 'south-korea', leagueZh: 'K2联赛', leagueEn: 'K League 2', levelKey: 'second' },
  'spain-copa-del-rey': { countryKey: 'spain', leagueZh: '西班牙国王杯', leagueEn: 'Copa del Rey', levelKey: 'cup' },
  'spain-la-liga': { countryKey: 'spain', leagueZh: '西甲', leagueEn: 'La Liga', levelKey: 'top' },
  'spain-segunda-division': { countryKey: 'spain', leagueZh: '西乙', leagueEn: 'Segunda Division', levelKey: 'second' },
  'sweden-allsvenskan': { countryKey: 'sweden', leagueZh: '瑞典超', leagueEn: 'Allsvenskan', levelKey: 'top' },
  'sweden-division-1': { countryKey: 'sweden', leagueZh: '瑞典甲', leagueEn: 'Division 1', levelKey: 'lower' },
  'switzerland-challenge-league': { countryKey: 'switzerland', leagueZh: '瑞士挑', leagueEn: 'Challenge League', levelKey: 'second' },
  'switzerland-super-league': { countryKey: 'switzerland', leagueZh: '瑞士超', leagueEn: 'Super League', levelKey: 'top' },
  'thailand-thai-league-t1': { countryKey: 'thailand', leagueZh: '泰超', leagueEn: 'Thai League T1', levelKey: 'top' },
  'turkey-1-lig': { countryKey: 'turkey', leagueZh: '土甲', leagueEn: '1. Lig', levelKey: 'second' },
  'turkey-super-lig': { countryKey: 'turkey', leagueZh: '土超', leagueEn: 'Super Lig', levelKey: 'top' },
  'turkey-turkish-cup': { countryKey: 'turkey', leagueZh: '土耳其杯', leagueEn: 'Turkish Cup', levelKey: 'cup' },
  'uae-arabian-gulf-league': { countryKey: 'uae', leagueZh: '阿联酋职业联赛', leagueEn: 'Arabian Gulf League', levelKey: 'top' },
  'ukraine-ukrainian-premier-league': { countryKey: 'ukraine', leagueZh: '乌超', leagueEn: 'Ukrainian Premier League', levelKey: 'top' },
  'uruguay-primera-division': { countryKey: 'uruguay', leagueZh: '乌拉圭甲级联赛', leagueEn: 'Primera Division', levelKey: 'top' },
  'usa-mls': { countryKey: 'usa', leagueZh: '美职联', leagueEn: 'MLS', levelKey: 'top' },
  'uzbekistan-uzbekistan-super-league': { countryKey: 'uzbekistan', leagueZh: '乌兹别克斯坦超级联赛', leagueEn: 'Uzbekistan Super League', levelKey: 'top' },
  'venezuela-primera-division': { countryKey: 'venezuela', leagueZh: '委内瑞拉甲级联赛', leagueEn: 'Primera Division', levelKey: 'top' },
  'wales-welsh-premier-league': { countryKey: 'wales', leagueZh: '威尔士超级联赛', leagueEn: 'Welsh Premier League', levelKey: 'top' },
  'new-zealand-central-league': { countryKey: 'new-zealand', leagueZh: '新西中联', leagueEn: 'Central League', levelKey: 'lower' },
  'new-zealand-northern-league': { countryKey: 'new-zealand', leagueZh: '新西北联', leagueEn: 'Northern League', levelKey: 'lower' },
  'australia-a-league-women': { countryKey: 'australia', leagueZh: '澳女联', leagueEn: 'A-League Women', levelKey: 'top' },
  'australia-south-australia-npl': { countryKey: 'australia', leagueZh: '澳南超', leagueEn: 'South Australia NPL', levelKey: 'lower' },
  'australia-tasmania-npl': { countryKey: 'australia', leagueZh: '澳塔超', leagueEn: 'Tasmania NPL', levelKey: 'lower' },
  'australia-northern-nsw-reserves': { countryKey: 'australia', leagueZh: '澳威北后备', leagueEn: 'Northern NSW Reserves', levelKey: 'lower' },
  'australia-victoria-u23': { countryKey: 'australia', leagueZh: '澳维U23', leagueEn: 'Victoria U23', levelKey: 'lower' },
  'australia-victoria-womens-premier': { countryKey: 'australia', leagueZh: '澳维女超', leagueEn: 'Victoria Women Premier', levelKey: 'lower' },
  'australia-victoria-npl': { countryKey: 'australia', leagueZh: '澳维超', leagueEn: 'Victoria NPL', levelKey: 'lower' },
};

const LEAGUE_ALIASES: Record<string, string> = {
  'azerbaijan-premyer-liqas': 'azerbaijan-premyer-liqasi',
  '亚女冠杯': 'asia-afc-womens-champions-league',
  '印尼甲': 'indonesia-liga-1',
  '国际友谊': 'europe-international-friendly',
  '球会友谊': 'europe-club-friendly',
  '欧青u17': 'europe-uefa-u17-championship',
  '欧青u19': 'europe-uefa-u19-championship',
  '波女超': 'poland-womens-ekstraliga',
  '澳女联': 'australia-a-league-women',
  '澳洲甲': 'australia-a-league',
  '澳南超': 'australia-south-australia-npl',
  '澳塔超': 'australia-tasmania-npl',
  '澳威北后备': 'australia-northern-nsw-reserves',
  '澳威超': 'australia-new-south-wales-npl',
  '澳维u23': 'australia-victoria-u23',
  '澳维女超': 'australia-victoria-womens-premier',
  '澳维超': 'australia-victoria-npl',
  '日女联': 'japan-we-league-short',
  '日职女甲': 'japan-nadeshiko-league-1',
  '日足联': 'japan-japan-football-league',
  '新西中联': 'new-zealand-central-league',
  '新西北联': 'new-zealand-northern-league',
  '美冠联': 'usa-mls',
};

function prettifySlug(value: string): string {
  return value
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function inferCountryKey(slug: string): string {
  const keys = Object.keys(COUNTRY_CATALOG).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (slug === key || slug.startsWith(`${key}-`)) {
      return key;
    }
  }
  return 'other';
}

function inferCountryKeyFromChineseLeagueName(name: string): string {
  const value = name.trim();
  if (!value) return 'other';
  const rules: Array<[RegExp, string]> = [
    [/球会友谊|国际友谊|大西洋杯|雷克锦标|芬联杯|芬甲联杯|爱沙冬锦|冰联杯|世俱杯|土伦杯|女世界杯|世青杯|世青U17|世青U20|国际U20|TIP杯/, 'world'],
    [/欧冠|欧联|欧协|欧会杯|欧罗巴杯|欧女杯|欧女国联|欧国联|欧青|欧青U21外|欧青U19|欧青U17|女欧U17/, 'europe'],
    [/亚冠|亚女冠杯|亚协杯|亚洲预选|亚青U23|亚运男足|女亚杯|东南锦|海湾运|阿拉冠|女东南运/, 'asia'],
    [/非洲杯|非冠杯|非联杯|非青杯|非洲预选|非洲南女杯|非国锦标|非女冠杯|非足联|女非国杯/, 'africa'],
    [/自由杯|南球杯|南美杯|解放者杯|南美U20/, 'south-america'],
    [/美洲联/, 'north-america'],
    [/美金杯|黄金杯|美青杯|加勒比杯|北冠杯|泛美男足/, 'north-america'],
    [/南美预选/, 'south-america'],
    [/球会友谊|国际友谊|超联杯/, 'world'],
    [/大洋联|FIFA系列赛/, 'world'],
    [/英超国际杯|英锦赛|英足总|英联杯|英议|英冠|英甲|英乙|英超|英U21|英女|足总杯|联赛杯/, 'england'],
    [/英女冠|英社盾/, 'england'],
    [/苏超|苏冠|苏甲|苏乙/, 'scotland'],
    [/威超|威冠南|威冠北|威联杯/, 'wales'],
    [/北爱/, 'northern-ireland'],
    [/爱女联|爱尔高联|爱超|爱甲/, 'republic-of-ireland'],
    [/美职业|美独联|美公开赛|美冠联|美乙|美超|美女职|美职联|美公开|美职业后备/, 'usa'],
    [/圣青杯|巴西甲|巴西乙|巴丁|巴西杯|巴圣甲|巴帕联|巴国诺联|巴高联|巴卡德联|巴伯联|巴米联|巴皮联|巴卡皮联|巴巴亚联|巴青锦|巴青联|巴圣青联|巴地区|里约锦|里约锦TG|巴亚马联|巴格甲|巴圣女联|巴伊联|巴波联|巴帕拉甲|巴女锦U20|巴巴亚乙|巴法杯|巴戈乙|里约乙|巴托联|巴帕拉乙|巴高乙|巴米青联|巴女甲|巴高杯|巴U20杯|巴青杯|巴王杯/, 'brazil'],
    [/澳足总|澳洲甲|澳女联|澳威|澳维|澳昆|澳塔|澳西|澳布|澳首|澳南|澳北/, 'australia'],
    [/高银牌|高级银牌|港菁杯|香港超|香港甲|港足总/, 'hong-kong'],
    [/阿后备|阿TA|阿TB|阿丙曼特|阿女甲|阿甲|阿乙|阿丁曼特春|阿丁曼特秋|阿夏赛|阿女锦|阿后杯/, 'argentina'],
    [/哥伦女足|哥伦甲春|哥伦甲秋|哥伦甲附/, 'colombia'],
    [/玻利甲/, 'bolivia'],
    [/巴拉甲/, 'paraguay'],
    [/秘鲁甲/, 'peru'],
    [/委内超|委内乙/, 'venezuela'],
    [/哥斯甲|哥斯乙/, 'costa-rica'],
    [/危地甲|危地乙/, 'guatemala'],
    [/萨尔超/, 'el-salvador'],
    [/洪都甲/, 'honduras'],
    [/牙买超/, 'jamaica'],
    [/墨/, 'mexico'],
    [/加拿职/, 'canada'],
    [/阿尔甲|阿尔乙|阿尔乙西|阿尔乙东|阿尔乙中|阿尔杯/, 'algeria'],
    [/摩洛超/, 'morocco'],
    [/摩洛乙|摩洛杯/, 'morocco'],
    [/突尼甲|突尼乙/, 'tunisia'],
    [/突尼杯/, 'tunisia'],
    [/埃及甲|埃及超/, 'egypt'],
    [/巴林超|巴林甲/, 'bahrain'],
    [/科威特联|科威杯|科元首杯|科威甲/, 'kuwait'],
    [/卡塔尔联|卡塔杯|卡后备|卡塔乙|卡亲王杯/, 'qatar'],
    [/阿曼联/, 'oman'],
    [/阿曼杯|阿曼苏杯/, 'oman'],
    [/约超联|约旦甲/, 'jordan'],
    [/沙地甲|沙地联|沙地青|沙王冠|沙特联|沙地乙A|沙地乙B|沙地后备/, 'saudi-arabia'],
    [/阿联酋甲|阿联杯|阿联U21|阿联酋联/, 'uae'],
    [/伊朗/, 'iran'],
    [/乌兹超|乌兹甲/, 'uzbekistan'],
    [/哈萨超|哈萨甲/, 'kazakhstan'],
    [/哈萨克超|哈萨杯/, 'kazakhstan'],
    [/印尼超/, 'indonesia'],
    [/印度超|印度甲|印果超|印米佐超/, 'india'],
    [/日职联|日乙|日足联|日女联|日职女甲/, 'japan'],
    [/女日联杯|日大学女锦/, 'japan'],
    [/韩K联|韩K2联|韩足总|韩女联/, 'south-korea'],
    [/中台联|中甲|中超|中国足协杯/, 'china'],
    [/德堡州联|德甲|德乙|德丙|德国杯|德女联/, 'germany'],
    [/法甲|法乙|法国杯|法女甲/, 'france'],
    [/西甲|西乙|西杯/, 'spain'],
    [/皇后杯/, 'spain'],
    [/意甲|意乙|意杯|意青联甲|意女甲/, 'italy'],
    [/葡超|葡甲|葡杯|葡女锦/, 'portugal'],
    [/荷甲|荷乙|荷兰杯|荷女甲/, 'netherlands'],
    [/比甲|比乙|比U21/, 'belgium'],
    [/瑞士超|瑞士挑|瑞士甲/, 'switzerland'],
    [/瑞典超|瑞典甲/, 'sweden'],
    [/挪超|挪甲/, 'norway'],
    [/丹麦甲|丹麦超/, 'denmark'],
    [/捷甲|捷乙/, 'czech'],
    [/波女超|波兰|波青联/, 'poland'],
    [/波斯甲/, 'bosnia'],
    [/奥甲|奥乙/, 'austria'],
    [/希腊/, 'greece'],
    [/以丙|以乙南|以乙北|以甲|以超|以杯|以女甲|以U19/, 'israel'],
    [/俄甲|俄超|俄青联/, 'russia'],
    [/乌克超|乌超/, 'ukraine'],
    [/塞尔甲|塞尔超/, 'serbia'],
    [/斯伐甲|斯伐超/, 'slovakia'],
    [/斯亚甲|斯亚乙|斯亚U19/, 'slovenia'],
    [/克亚甲|克亚乙|克乙|克亚U19/, 'croatia'],
    [/格鲁甲|格鲁乙|格鲁杯|格鲁超杯/, 'georgia'],
    [/阿塞超|阿塞杯/, 'azerbaijan'],
    [/阿美超|阿美甲|阿美杯/, 'armenia'],
    [/阿尔巴超/, 'albania'],
    [/阿尔巴甲|阿尔巴杯/, 'albania'],
    [/白俄甲|白俄超|白俄杯/, 'belarus'],
    [/保甲|保乙/, 'bulgaria'],
    [/塞浦甲|塞浦冠|塞浦降/, 'cyprus'],
    [/塞浦杯|塞浦乙|塞浦乙升|塞浦乙降/, 'cyprus'],
    [/罗甲|罗乙|罗丙|罗杯/, 'romania'],
    [/爱沙甲|爱沙乙/, 'estonia'],
    [/拉脱超/, 'latvia'],
    [/立陶甲|立陶乙/, 'lithuania'],
    [/冰岛超|冰岛甲|冰岛乙|冰岛丙|冰女甲|冰联杯/, 'iceland'],
    [/冰女超|冰岛杯|冰岛U19/, 'iceland'],
    [/芬甲|芬乙A|芬乙B|芬乙C|芬超/, 'finland'],
    [/匈甲|匈乙|匈杯/, 'hungary'],
    [/匈女甲/, 'hungary'],
    [/马耳甲/, 'malta'],
    [/马挑杯|马尔甲/, 'malta'],
    [/黑山甲/, 'montenegro'],
    [/黑山乙/, 'montenegro'],
    [/北马其/, 'north-macedonia'],
    [/肯尼超/, 'kenya'],
    [/尼日超A|尼日超B/, 'nigeria'],
    [/尼日超/, 'nigeria'],
    [/缅甸联/, 'myanmar'],
    [/孟加拉联/, 'bangladesh'],
    [/越南甲|越南联|越南杯/, 'vietnam'],
    [/泰甲|泰超/, 'thailand'],
    [/新加坡/, 'singapore'],
    [/马来|马足总/, 'malaysia'],
    [/南非/, 'south-africa'],
    [/哥斯甲|哥斯乙/, 'costa-rica'],
    [/危地甲|危地乙/, 'guatemala'],
    [/尼拉甲/, 'nicaragua'],
    [/乌拉甲|乌拉乙|乌拉后备/, 'uruguay'],
    [/厄瓜甲|厄乙/, 'ecuador'],
    [/厄瓜乙/, 'ecuador'],
    [/新西/, 'new-zealand'],
    [/玻利杯/, 'bolivia'],
    [/斯亚杯|斯尼杯/, 'slovenia'],
    [/克亚丙/, 'croatia'],
    [/阿塞杯/, 'azerbaijan'],
    [/巴米乙|巴阿锦标|巴希甲|里约杯/, 'brazil'],
    [/哥斯杯/, 'costa-rica'],
    [/爱足杯/, 'republic-of-ireland'],
    [/阿夏赛/, 'argentina'],
    [/巴林杯/, 'bahrain'],
    [/约盾杯/, 'jordan'],
    [/芬兰杯|芬女杯|芬乙附/, 'finland'],
    [/哥斯女甲|哥超杯|哥斯杯/, 'costa-rica'],
    [/乌拉超杯/, 'uruguay'],
    [/克亚杯/, 'croatia'],
    [/立超杯/, 'lithuania'],
    [/加泰杯/, 'spain'],
    [/女瑞典杯|瑞青超|瑞青超西/, 'sweden'],
    [/波女杯|波超杯/, 'poland'],
    [/罗女超/, 'romania'],
    [/乌兹杯/, 'uzbekistan'],
    [/南联杯/, 'south-africa'],
    [/维亚杯/, 'world'],
    [/世女欧预|女欧U19/, 'europe'],
    [/东南亚U23|阿拉运/, 'asia'],
    [/非洲预选|奥非预|女奥非预/, 'africa'],
  ];

  for (const [pattern, countryKey] of rules) {
    if (pattern.test(value)) return countryKey;
  }
  return 'other';
}

function inferLevelKeyFromChineseLeagueName(name: string): LeagueLevelKey {
  const value = name.trim();
  if (!value) return 'other';
  if (/球会友谊|国际友谊|大西洋杯|雷克锦标|芬联杯|芬甲联杯|爱沙冬锦|冰联杯|世俱杯/.test(value)) {
    return 'friendly';
  }
  if (/欧冠|欧联|欧协|欧会杯|欧罗巴杯|欧女杯|欧女国联|欧青|欧青U21外|亚冠|亚女冠杯|亚协杯|亚洲预选|亚青U23|亚运男足|自由杯|南球杯|南美杯|解放者杯|美洲联|非洲杯|非冠杯|非联杯|非青杯|非国锦标|阿拉冠|海湾运|东南锦/.test(value)) {
    return 'continental';
  }
  if (/世女欧预|女欧U19|女欧U17|非洲预选|奥非预|女奥非预|阿拉运|中美运女|中美运男|泛美男足|女世杯附|女东南运|北冠杯|加勒比杯|欧国联|非女冠杯|非足联|女非国杯/.test(value)) {
    return 'continental';
  }
  if (/杯|锦标|足总|英锦赛|高银牌|高级银牌|港菁杯|沙王冠|美公开赛|公开赛|英社盾|阿夏赛|维亚杯/.test(value)) {
    return 'cup';
  }
  if (/后备|U21|U23|U20|U19|U17|青锦|青联|青年|德堡州联|英议|中台联|澳昆专联|澳维U23|澳维U21|澳威北后备|美独联|美乙|美超|日足联|瑞士甲|阿TA|阿TB|阿后备|圣青杯|巴丁|巴圣甲|巴帕联|巴国诺联|巴高联|巴卡德联|巴伯联|巴巴亚联|巴米联|巴皮联|巴青联|巴青锦|巴圣青联|里约锦TG|里约锦|里约青锦|爱尔高联|威冠南|威冠北|俄青联|波青联|英U21|比U21|沙地青|中U21|澳维亚|法戊|德戊|克亚丙|印米佐超|沙地乙A|沙地乙B|沙地后备|阿丁曼特春|阿丁曼特秋|冰岛乙|冰岛丙|冰岛U19|巴伊联|巴波联|巴帕拉甲|巴女锦U20|巴巴亚乙|巴戈乙|里约乙|巴托联|巴帕拉乙|巴高乙|巴米青联|巴高杯|巴U20杯|巴青杯/.test(value)) {
    return 'lower';
  }
  if (/英冠|葡甲|荷乙|丹麦甲|俄甲|韩K2联|塞尔甲|埃及甲|沙地甲|阿联酋甲|印度甲|以甲|泰甲|哥斯乙|危地乙|阿尔乙|芬甲|匈乙|香港甲|美冠联|厄乙|克亚乙|斯亚乙|立陶乙|爱沙乙|巴林甲|哈萨甲|约旦甲|西乙|意乙|德乙|法乙|中甲|日乙|J2|比乙|罗乙|白俄甲|乌兹甲|阿美甲|卡塔乙|科威甲/.test(value)) {
    return 'second';
  }
  if (/美职业|美职联|日职联|日女联|日职女甲|韩K联|韩女联|捷甲|塞浦甲|以超|乌克超|乌超|玻利甲|秘鲁甲|巴西甲|巴西乙|哥伦甲|沙地联|沙特联|印度超|牙买超|摩洛超|阿尔甲|匈甲|克亚甲|斯亚甲|阿美超|阿塞超|卡塔尔联|科威特联|威超|澳洲甲|澳女联|澳威超|澳维超|澳西超|澳塔超|巴林超|缅甸联|越南联|孟加拉联|尼拉甲|委内超|巴拉甲|哥斯甲|危地甲|萨尔超|洪都甲|立陶甲|马耳甲|香港超|印尼超|德女联|法女甲|意女甲|哥伦女足|阿女甲|土女甲|葡女锦|波女超|冰女甲|荷女甲|美女职|加拿职|哥斯女甲|罗女超|巴女甲/.test(value)) {
    return 'top';
  }
  if (/英女冠/.test(value)) return 'second';
  if (/FIFA系列赛/.test(value)) return 'friendly';
  if (/阿女锦|日大学女锦/.test(value)) return 'cup';
  if (/友谊/.test(value)) return 'friendly';
  if (/乙|丙|丁/.test(value)) return 'lower';
  if (/甲/.test(value)) return 'top';
  if (/超|联/.test(value)) return 'top';
  return 'other';
}

function inferLeagueEnglish(slug: string, countryKey: string): string {
  const leaguePart = slug === countryKey ? slug : slug.replace(new RegExp(`^${countryKey}-`), '');
  return prettifySlug(leaguePart);
}

export function getLeagueCatalogEntry(slug: string): LeagueCatalogEntry {
  const normalizedSlug = normalizeLeagueCatalogSlug(slug);
  const entry = LEAGUE_CATALOG[normalizedSlug];

  if (entry) {
    const country = COUNTRY_CATALOG[entry.countryKey];
    return {
      ...entry,
      countryZh: country?.zh ?? entry.countryKey,
      countryEn: country?.en ?? prettifySlug(entry.countryKey),
    };
  }

  const countryKey = inferCountryKey(normalizedSlug);
  const country = COUNTRY_CATALOG[countryKey];
  return {
    countryKey,
    countryZh: country?.zh ?? prettifySlug(countryKey),
    countryEn: country?.en ?? prettifySlug(countryKey),
    leagueZh: prettifySlug(normalizedSlug),
    leagueEn: inferLeagueEnglish(normalizedSlug, countryKey),
    levelKey: 'other',
  };
}

export function inferLeagueCatalogEntryFromName(name: string): LeagueCatalogEntry {
  const directSlug = findLeagueCatalogSlugByName(name);
  if (directSlug) {
    return getLeagueCatalogEntry(directSlug);
  }

  const countryKey = inferCountryKeyFromChineseLeagueName(name);
  const country = COUNTRY_CATALOG[countryKey];
  const levelKey = inferLevelKeyFromChineseLeagueName(name);
  return {
    countryKey,
    countryZh: country?.zh ?? prettifySlug(countryKey),
    countryEn: country?.en ?? prettifySlug(countryKey),
    leagueZh: name.trim() || '未知联赛',
    leagueEn: name.trim() || 'Unknown League',
    levelKey,
  };
}

export function normalizeLeagueCatalogSlug(slug: string): string {
  const normalized = slug.toLowerCase();
  return LEAGUE_ALIASES[normalized] ?? normalized;
}

export function getLeagueDisplayName(slug: string, lang: 'zh' | 'en'): string {
  const catalogEntry = getLeagueCatalogEntry(slug);
  const entry = (catalogEntry.countryKey === 'other' && /[\u4e00-\u9fa5]/.test(slug))
    ? inferLeagueCatalogEntryFromName(slug)
    : catalogEntry;
  return lang === 'zh' ? entry.leagueZh : entry.leagueEn;
}

export function findLeagueCatalogSlugByName(name: string): string | null {
  const target = name.trim().toLowerCase();
  if (!target) return null;

  const alias = LEAGUE_ALIASES[target] ?? LEAGUE_ALIASES[name.trim()];
  if (alias) return alias;

  for (const [slug, entry] of Object.entries(LEAGUE_CATALOG)) {
    if (
      entry.leagueZh.toLowerCase() === target
      || entry.leagueEn.toLowerCase() === target
    ) {
      return slug;
    }
  }

  return null;
}

export function getCountryDisplayName(countryKey: string, lang: 'zh' | 'en'): string {
  const country = COUNTRY_CATALOG[countryKey];
  if (country) {
    return lang === 'zh' ? country.zh : country.en;
  }
  return prettifySlug(countryKey);
}

export function getLeagueLevelDisplayName(levelKey: LeagueLevelKey, lang: 'zh' | 'en'): string {
  return LEVEL_LABELS[lang][levelKey];
}

export function getLeagueOptionLabel(slug: string, lang: 'zh' | 'en'): string {
  const catalogEntry = getLeagueCatalogEntry(slug);
  const entry = (catalogEntry.countryKey === 'other' && /[\u4e00-\u9fa5]/.test(slug))
    ? inferLeagueCatalogEntryFromName(slug)
    : catalogEntry;
  const countryName = lang === 'zh' ? entry.countryZh : entry.countryEn;
  const leagueName = lang === 'zh' ? entry.leagueZh : entry.leagueEn;
  return `${countryName} - ${leagueName}`;
}
