var WidgetMetadata = {
  id: 'rex_widgets',
  title: 'RexWidgets',
  description: '悬疑剧场 · 影院热映 · 网播热度 · 综艺热度，豆瓣/猫眼榜单 + TMDB 匹配，每日自动更新',
  author: '两块',
  site: 'https://github.com/2kuai/RexWidgets',
  version: '1.4.10',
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
      title: '悬疑剧场',
      subtitle: '迷雾 / 白夜 / X 剧场悬疑剧，豆瓣豆列 + TMDB 匹配，正在热播与即将上线每日更新',
      functionName: 'getSuspenseTheater',
      cacheDuration: 43200,
      params: [
        {
          name: 'status',
          title: '状态',
          type: 'enumeration',
          enumOptions: [
            { title: '正在热播', value: 'aired' },
            { title: '即将上线', value: 'upcoming' }
          ]
        },
        {
          name: 'platformId',
          title: '剧场',
          type: 'enumeration',
          enumOptions: [
            { title: '全部剧场', value: 'all' },
            { title: '迷雾剧场', value: '迷雾剧场' },
            { title: '白夜剧场', value: '白夜剧场' },
            { title: 'X剧场', value: 'X剧场' }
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
      title: '网播热度',
      subtitle: '猫眼网播热度榜 + TMDB 匹配，可按平台筛选，每日更新',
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
      title: '综艺热度',
      subtitle: '猫眼综艺热度榜 + TMDB 匹配，可按平台筛选，每日更新',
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
      title: '影院热映',
      subtitle: '豆瓣正在热映 / 即将上映 + TMDB 匹配，每日更新',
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
async function getSuspenseTheater(params = {}) {
  const data = await Utils.fetchData(THEATER_DATA_URL);
  if (!data) return Utils.emptyTips;

  const section = params.status || 'aired';
  let list;
  if (!params.platformId || params.platformId === 'all') {
    list = Object.keys(data)
      .filter(k => k !== 'last_updated')
      .flatMap(k => data[k]?.[section] || []);
    list = Utils.dedupe(list);
  } else {
    list = data[params.platformId]?.[section] || [];
  }

  return Utils.sortList(Utils.filterNoPoster(list, params.hideNoPoster === 'true'), params.sort_by);
}

/**
 * 影院热映
 * 数据由 GitHub Actions 每日以豆瓣榜单为种子 + TMDB 严格匹配生成，
 * 见 scripts/update-data.js（cinema）
 */
async function getMovies(params = {}) {
  const data = await Utils.fetchData(CINEMA_DATA_URL);
  if (!data) return Utils.emptyTips;

  const rawStatus = params.releaseStatus || params.status || params.sort || 'now_playing';
  const section = { '正在热映': 'now_playing', '即将上映': 'coming_soon', comingSoon: 'coming_soon', nowPlaying: 'now_playing' }[rawStatus] || rawStatus;
  const list = data[section] || data.now_playing || [];
  const filtered = Utils.filterNoPoster(list, params.hideNoPoster === 'true');
  return Utils.sortList(filtered, params.sort_by);
}

/**
 * 网播热度 / 综艺热度（两个模块共用同一份数据）
 * 数据由 GitHub Actions 每小时以猫眼网播热度榜为种子 + TMDB 匹配生成，
 * 见 scripts/update-data.js（maoyan）。默认顺序即榜单名次；
 * popularity 为 TMDB 原值，猫眼热度在 heat 字段，并零宽编码进 description（见下）。
 */

// 热度零宽编码：Rex 宿主下发到首页 HTML 模块时只保留标准字段，heat 会被丢掉，
// 故把热度编进 description 携带：round(heat*100) 转 13 位三进制（定宽补零），
// 0/1/2 分别映射 U+200B/U+200C/U+200D，插在简介第一个字之后
// （防尾部截断，也防首尾 trim 误删）。解码：取简介中连续零宽字符段，
// 按同一映射还原三进制数再除以 100。数据源不改，只在模块返回前编码。
const HEAT_ZW_DIGITS = ['\u200B', '\u200C', '\u200D'];
const HEAT_ZW_WIDTH = 13;

function encodeHeatIntoDescription(item) {
  const heat = parseFloat(item && item.heat);
  if (!Number.isFinite(heat)) return item;
  const desc = String(item.description || '').replace(/[\u200B\u200C\u200D]/g, '');
  let value = Math.round(heat * 100);
  const max = Math.pow(3, HEAT_ZW_WIDTH) - 1;
  if (value < 0) value = 0;
  if (value > max) value = max;
  let encoded = '';
  for (let i = 0; i < HEAT_ZW_WIDTH; i++) {
    encoded = HEAT_ZW_DIGITS[value % 3] + encoded;
    value = Math.floor(value / 3);
  }
  const chars = Array.from(desc);
  const description = chars.length
    ? chars[0] + encoded + chars.slice(1).join('')
    : '。' + encoded + '暂无简介';
  return { ...item, description };
}

async function getMaoyanBoard(params, category) {
  const data = await Utils.fetchData(MAOYAN_DATA_URL);
  if (!data) return Utils.emptyTips;

  const boards = data[category] || {};
  const list = boards[params.platform || 'all'] || [];
  const encoded = list.map(encodeHeatIntoDescription);
  return Utils.sortList(Utils.filterNoPoster(encoded, params.hideNoPoster === 'true'), params.sort_by);
}

async function getMaoyanHeat(params = {}) {
  return getMaoyanBoard(params, 'tv');
}

async function getMaoyanVarietyHeat(params = {}) {
  return getMaoyanBoard(params, 'variety');
}
