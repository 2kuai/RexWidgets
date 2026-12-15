var WidgetMetadata = {
  id: 'rex_widgets',
  title: '影视热榜',
  description: '热门影视榜单，随时查看当下高热度作品',
  author: '两块',
  site: 'https://github.com/2kuai/RexWidgets',
  version: '1.4.21',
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
      subtitle: '迷雾 / 白夜 / X 三大悬疑剧场在播与待播',
      functionName: 'getTheater',
      cacheDuration: 43200,
      params: [
        {
          name: 'theater',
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
 * 悬疑剧场（迷雾 / 白夜 / X 合并为一个模块）
 * 数据由 GitHub Actions 每日抓取豆列 + TMDB 匹配生成，见 scripts/update-data.js（theater）。
 *
 * description 首行编码剧场归属：不可见标识符 + 剧场名，换行后为真实简介。
 *   迷雾剧场：\u200b迷雾剧场\n{简介}
 *   白夜剧场：\u200c白夜剧场\n{简介}
 *   X剧场：   \u2061X剧场\n{简介}
 * 卡片脚本解析首行即可分剧场，简介取首行之后的部分。
 */
const THEATER_MARKERS = {
  '迷雾剧场': '\u200b',
  '白夜剧场': '\u200c',
  'X剧场': '\u2061'
};

function tagTheaterItems(items, theaterName) {
  const marker = THEATER_MARKERS[theaterName] || '';
  return items.map(item => ({
    ...item,
    description: `${marker}${theaterName}\n${item.description || ''}`
  }));
}

async function getTheater(params = {}) {
  const data = await Utils.fetchData(THEATER_DATA_URL);
  if (!data) return Utils.emptyTips;

  // 三剧场合并：已播 + 待播全部返回（待播 releaseDate 为空，卡片可据此分栏），
  // 跨剧场重复的剧按 TMDB id 去重，保留先出现的（迷雾 > 白夜 > X）
  const selected = THEATER_MARKERS[params.theater] ? [params.theater] : Object.keys(THEATER_MARKERS);
  const list = Utils.dedupe(selected.flatMap(theaterName =>
    tagTheaterItems([
      ...(data[theaterName]?.aired || []),
      ...(data[theaterName]?.upcoming || [])
    ], theaterName)
  ));

  return Utils.sortList(Utils.filterNoPoster(list, params.hideNoPoster === 'true'), params.sort_by);
}

/**
 * 影院热映
 * 数据由 GitHub Actions 每日以豆瓣榜单为种子 + TMDB 严格匹配生成，
 * 见 scripts/update-data.js（cinema）。wishCount 是自定义字段、宿主白名单投影会过滤，
 * 故同时编码进 description 首行：想看 {人数} · {上映日期}上映\n{真实简介}（日期为 releaseDate，缺失时省略该段），卡片解析首行取数。
 * 分组与名次仍用独立字段透传（group / rank）。
 */
async function getMovies(params = {}) {
  const data = await Utils.fetchData(CINEMA_DATA_URL);
  if (!data) return Utils.emptyTips;

  const rawStatus = params.releaseStatus || params.status || params.sort || 'now_playing';
  const section = { '正在热映': 'now_playing', '即将上映': 'coming_soon', comingSoon: 'coming_soon', nowPlaying: 'now_playing' }[rawStatus] || rawStatus;
  const list = data[section] || data.now_playing || [];
  const filtered = Utils.filterNoPoster(list, params.hideNoPoster === 'true');
  const sorted = Utils.sortList(filtered, params.sort_by);
  return sorted.map((item, index) => ({
    ...item,
    description: `想看 ${item.wishCount || 0}${item.releaseDate ? ` · ${item.releaseDate}上映` : ''}\n${item.description || ''}`,
    group: section,
    rank: index + 1
  }));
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
