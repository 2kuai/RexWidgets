var WidgetMetadata = {
  id: 'rex_widgets',
  title: '影视热榜',
  description: '热门影视榜单，随时查看当下高热度作品',
  author: '两块',
  site: 'https://github.com/2kuai/RexWidgets',
  version: '1.4.16',
  requiredVersion: '0.0.1',
  globalParams: [
    {
      name: 'hideNoPoster',
      title: '隐藏无封面资源',
      type: 'enumeration',
      enumOptions: [
        { title: '关闭', value: 'false' },
        { title: '开启', value: 'true' }
      ]
    }
  ],
  modules: [
    {
      title: '迷雾剧场',
      subtitle: '爱奇艺迷雾剧场在播与待播悬疑剧',
      functionName: 'getMistTheater',
      cacheDuration: 43200,
      params: [
        {
          name: 'sort_by',
          title: '排序',
          type: 'enumeration',
          enumOptions: [
            { title: '默认排序', value: 'default' },
            { title: '热度最高', value: 'popularity' },
            { title: '发布时间', value: 'time' },
            { title: '评分最高', value: 'rating' }
          ]
        }
      ]
    },
    {
      title: '白夜剧场',
      subtitle: '优酷白夜剧场在播与待播悬疑剧',
      functionName: 'getWhiteNightTheater',
      cacheDuration: 43200,
      params: [
        {
          name: 'sort_by',
          title: '排序',
          type: 'enumeration',
          enumOptions: [
            { title: '默认排序', value: 'default' },
            { title: '热度最高', value: 'popularity' },
            { title: '发布时间', value: 'time' },
            { title: '评分最高', value: 'rating' }
          ]
        }
      ]
    },
    {
      title: 'X剧场',
      subtitle: '腾讯视频 X 剧场在播与待播悬疑剧',
      functionName: 'getXTheater',
      cacheDuration: 43200,
      params: [
        {
          name: 'sort_by',
          title: '排序',
          type: 'enumeration',
          enumOptions: [
            { title: '默认排序', value: 'default' },
            { title: '热度最高', value: 'popularity' },
            { title: '发布时间', value: 'time' },
            { title: '评分最高', value: 'rating' }
          ]
        }
      ]
    },
    {
      title: '热播剧集',
      subtitle: '优酷、爱奇艺、腾讯、芒果及全网热播剧实时排行',
      functionName: 'getMaoyanHeat',
      cacheDuration: 1800,
      params: [
        {
          name: 'platform',
          title: '平台',
          type: 'enumeration',
          enumOptions: [
            { title: '全网', value: 'all' },
            { title: '优酷', value: 'youku' },
            { title: '爱奇艺', value: 'iqiyi' },
            { title: '腾讯视频', value: 'tencent' },
            { title: '芒果TV', value: 'mgtv' }
          ]
        },
        {
          name: 'sort_by',
          title: '排序',
          type: 'enumeration',
          enumOptions: [
            { title: '默认排序', value: 'default' },
            { title: '热度最高', value: 'popularity' },
            { title: '发布时间', value: 'time' },
            { title: '评分最高', value: 'rating' }
          ]
        }
      ]
    },
    {
      title: '热门综艺',
      subtitle: '优酷、爱奇艺、腾讯、芒果及全网热门综艺实时排行',
      functionName: 'getMaoyanVarietyHeat',
      cacheDuration: 1800,
      params: [
        {
          name: 'platform',
          title: '平台',
          type: 'enumeration',
          enumOptions: [
            { title: '全网', value: 'all' },
            { title: '优酷', value: 'youku' },
            { title: '爱奇艺', value: 'iqiyi' },
            { title: '腾讯视频', value: 'tencent' },
            { title: '芒果TV', value: 'mgtv' }
          ]
        },
        {
          name: 'sort_by',
          title: '排序',
          type: 'enumeration',
          enumOptions: [
            { title: '默认排序', value: 'default' },
            { title: '热度最高', value: 'popularity' },
            { title: '发布时间', value: 'time' },
            { title: '评分最高', value: 'rating' }
          ]
        }
      ]
    },
    {
      title: '院线电影',
      subtitle: '国内正在热映和即将上映的院线新片',
      functionName: 'getMovies',
      cacheDuration: 43200,
      params: [
        {
          name: 'releaseStatus',
          title: '状态',
          type: 'enumeration',
          enumOptions: [
            { title: '正在热映', value: 'now_playing' },
            { title: '即将上映', value: 'coming_soon' }
          ]
        },
        {
          name: 'sort_by',
          title: '排序',
          type: 'enumeration',
          enumOptions: [
            { title: '默认排序', value: 'default' },
            { title: '热度最高', value: 'popularity' },
            { title: '发布时间', value: 'time' },
            { title: '评分最高', value: 'rating' }
          ]
        }
      ]
    }
  ]
};

const THEATER_DATA_URL = 'https://raw.githubusercontent.com/2kuai/RexWidgets/main/data/theater-data.json';
const CINEMA_DATA_URL = 'https://raw.githubusercontent.com/2kuai/RexWidgets/main/data/cinema-movies.json';
const MAOYAN_DATA_URL = 'https://raw.githubusercontent.com/2kuai/RexWidgets/main/data/maoyan-web-heat.json';

const Utils = {
  emptyTips: [{ id: 'empty', type: 'text', title: '⚠️ 加载失败', description: '请检查网络后重试' }],

  // 先直连 GitHub，失败自动走默认加速源 ghproxy；都失败返回 null
  // （旧版失败返回 emptyTips 数组，调用方误当数据处理会静默出错）
  async fetchData(dataUrl) {
    for (const url of [dataUrl, `https://ghproxy.net/${dataUrl}`]) {
      try {
        const resp = await Widget.http.get(url);
        const data = resp?.data;
        if (data && typeof data === 'object' && !Array.isArray(data)) return data;
      } catch (e) {
        console.error(`[Error] ${url}: ${e.message}`);
      }
    }
    return null;
  },

  // 同一部剧可能同时出现在多个剧场豆列里，合并时按 TMDB id 去重
  dedupe(list) {
    const seen = new Set();
    return list.filter(item => {
      if (item?.id == null) return true;
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  },

  // 全局开关「隐藏无封面资源」：过滤掉没有海报封面（posterPath 为空）的条目
  filterNoPoster(list, enabled) {
    if (!enabled) return list;
    return list.filter(item => item?.posterPath);
  },

  sortList(list, sortBy) {
    if (!sortBy || sortBy === 'default' || list.length < 2) return list;
    const sorted = [...list];
    switch (sortBy) {
      case 'rating':
        return sorted.sort((a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0));
      case 'popularity':
        return sorted.sort((a, b) => (parseFloat(b.popularity) || 0) - (parseFloat(a.popularity) || 0));
      case 'time':
        return sorted.sort((a, b) => (Date.parse(b.releaseDate) || 0) - (Date.parse(a.releaseDate) || 0));
      default:
        return list;
    }
  }
};

/**
 * 悬疑剧场
 * 数据由 GitHub Actions 每日抓取豆列 + TMDB 匹配生成，见 scripts/update-data.js（theater）
 */
async function getTheaterBoard(params, platformId) {
  const data = await Utils.fetchData(THEATER_DATA_URL);
  if (!data) return Utils.emptyTips;

  // 不分状态：已播 + 待播全部返回（待播 releaseDate 为空，卡片可据此分栏）
  const list = Utils.dedupe([
    ...(data[platformId]?.aired || []),
    ...(data[platformId]?.upcoming || [])
  ]);

  return Utils.sortList(Utils.filterNoPoster(list, params.hideNoPoster === 'true'), params.sort_by);
}

async function getMistTheater(params = {}) {
  return getTheaterBoard(params, '迷雾剧场');
}

async function getWhiteNightTheater(params = {}) {
  return getTheaterBoard(params, '白夜剧场');
}

async function getXTheater(params = {}) {
  return getTheaterBoard(params, 'X剧场');
}

/**
 * 影院热映
 * 数据由 GitHub Actions 每日以豆瓣榜单为种子 + TMDB 严格匹配生成，
 * 见 scripts/update-data.js（cinema）。数据源不变，输出时按 Pure.js 猫眼
 * 上游协议编码 description：行首暗标（\u200b 热映 / \u200c 待映）+
 * 首行结构化参数（以「 · 」分隔）+ 行尾 \u2064 名次标记（个数 = 名次），
 * 第二行起为真实简介。无猫眼分/想看/制式数据，首行只写评分、上映日、类型。
 */
function encodeCinemaItem(item, section, index) {
  const mark = section === 'coming_soon' ? '\u200c' : '\u200b';
  const parts = [];
  const rating = parseFloat(item.rating) || 0;
  if (rating > 0) parts.push(`评分 ${rating.toFixed(1)}`);
  const dateMatch = String(item.releaseDate || '').match(/^\d{4}-(\d{2})-(\d{2})/);
  if (dateMatch) parts.push(`${parseInt(dateMatch[1], 10)}月${parseInt(dateMatch[2], 10)}日上映`);
  const genres = String(item.genreTitle || '').split(',').map(s => s.trim()).filter(Boolean);
  if (genres.length > 0) parts.push(genres.join('/'));

  const synopsis = String(item.description || '').replace(/[\u200b\u200c\u2061\u2064]/g, '').trim();
  const firstLine = mark + parts.join(' · ') + '\u2064'.repeat(index + 1);
  return { ...item, description: synopsis ? `${firstLine}\n${synopsis}` : firstLine };
}

async function getMovies(params = {}) {
  const data = await Utils.fetchData(CINEMA_DATA_URL);
  if (!data) return Utils.emptyTips;

  const rawStatus = params.releaseStatus || params.status || params.sort || 'now_playing';
  const section = { '正在热映': 'now_playing', '即将上映': 'coming_soon', comingSoon: 'coming_soon', nowPlaying: 'now_playing' }[rawStatus] || rawStatus;
  const list = data[section] || data.now_playing || [];
  const filtered = Utils.filterNoPoster(list, params.hideNoPoster === 'true');
  const sorted = Utils.sortList(filtered, params.sort_by);
  return sorted.map((item, index) => encodeCinemaItem(item, section, index));
}

/**
 * 网播热度 / 综艺热度（两个模块共用同一份数据）
 * 数据由 GitHub Actions 每小时以猫眼网播热度榜为种子 + TMDB 匹配生成，
 * 见 scripts/update-data.js（maoyan）。默认顺序即榜单名次；
 * popularity 为 TMDB 原值，猫眼热度在 heat 字段，并明文借道 durationText/description（见下）。
 */

// 热度明文借道测试（2026-12-12）：零宽编码待真机验证，先用明文测字段穿透——
// durationText（TMDB 剧集列表一般没有此字段，最不容易被宿主覆写，卡片上不显示杂字）
// + description 开头兜底（确认简介是否被 TMDB 数据覆写）。HTML 卡不用动，
// 看卡上/详情里哪个字段出现了「热度 N」，就知道哪条道通。数据源不改。
function encodeHeatIntoItem(item) {
  const heat = Math.round(parseFloat(item && (item.heat ?? item.popularity)) || 0);
  if (!heat) return item;
  return {
    ...item,
    durationText: `热度 ${heat}`,
    description: `热度 ${heat} · ${String(item.description || '')}`
  };
}

async function getMaoyanBoard(params, category) {
  const data = await Utils.fetchData(MAOYAN_DATA_URL);
  if (!data) return Utils.emptyTips;

  const boards = data[category] || {};
  const list = boards[params.platform || 'all'] || [];
  const encoded = list.map(encodeHeatIntoItem);
  return Utils.sortList(Utils.filterNoPoster(encoded, params.hideNoPoster === 'true'), params.sort_by);
}

async function getMaoyanHeat(params = {}) {
  return getMaoyanBoard(params, 'tv');
}

async function getMaoyanVarietyHeat(params = {}) {
  return getMaoyanBoard(params, 'variety');
}
