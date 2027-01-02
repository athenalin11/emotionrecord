// 網頁版資料層：用瀏覽器 localStorage 取代 expo-sqlite。
// API 與 database.js（原生 SQLite 版）完全相同，Metro 在 web 打包時會自動選用本檔。
// 資料只存在使用者自己的瀏覽器，不會上傳到任何伺服器。

const KEYS = {
  sentiment: 'emogo_sentiment_records',
  vlog: 'emogo_vlog_records',
  gps: 'emogo_gps_records',
};
const SEEDED_KEY = 'emogo_demo_seeded';

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

const write = (key, rows) => localStorage.setItem(key, JSON.stringify(rows));

const insert = (key, row) => {
  const rows = read(key);
  const id = rows.reduce((max, r) => Math.max(max, r.id), 0) + 1;
  rows.push({ id, ...row });
  write(key, rows);
  return id;
};

const sortDesc = (rows) => rows.sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));

// 第一次造訪時放入幾筆示範資料，讓展示頁不會是空的
const seedDemoData = () => {
  if (localStorage.getItem(SEEDED_KEY)) return;
  const now = Date.now();
  const hours = (h) => new Date(now - h * 3600 * 1000).toISOString();
  const demo = [
    { h: 30, v: 7, a: 5, d: 6, notes: '(Demo data) Beautiful weather today, feeling good' },
    { h: 22, v: 4, a: 7, d: 3, notes: '(Demo data) Deadline coming up, a bit nervous' },
    { h: 6, v: 8, a: 4, d: 7, notes: '(Demo data) Had dinner with friends, feeling relaxed' },
  ];
  demo.forEach((item) => {
    const timestamp = hours(item.h);
    insert(KEYS.sentiment, {
      timestamp,
      valence: item.v,
      arousal: item.a,
      dominance: item.d,
      notes: item.notes,
    });
    insert(KEYS.vlog, { timestamp, video_uri: 'mock://web_demo.mp4', duration: 1 });
    insert(KEYS.gps, { timestamp, latitude: 25.0173, longitude: 121.5398, accuracy: 20 });
  });
  localStorage.setItem(SEEDED_KEY, '1');
};

// Older sentiment-only demo entries so the Insights comparison has something to show
const seedHistoryDemo = () => {
  if (localStorage.getItem('emogo_demo_history_seeded')) return;
  if (!localStorage.getItem(SEEDED_KEY) && read(KEYS.sentiment).length) return;
  const now = Date.now();
  const days = (d) => new Date(now - d * 86400000).toISOString();
  // [daysAgo, valence, arousal, dominance]
  [
    [3, 7, 5, 6], [5, 6, 3, 6], [8, 7, 6, 7], [11, 5, 4, 5], [14, 6, 4, 6],
    [18, 7, 5, 6], [23, 5, 3, 5], [27, 8, 6, 7],
    [33, 4, 7, 3], [36, 3, 4, 3], [40, 5, 3, 4], [44, 4, 6, 4],
    [48, 3, 3, 3], [52, 5, 5, 5], [56, 4, 7, 4],
  ].forEach(([d, v, a, dom]) =>
    insert(KEYS.sentiment, {
      timestamp: days(d),
      valence: v,
      arousal: a,
      dominance: dom,
      notes: '(Demo data)',
    })
  );
  localStorage.setItem('emogo_demo_history_seeded', '1');
};

export const initDatabase = () => {
  try {
    seedDemoData();
    seedHistoryDemo();
    console.log('✅ Web storage initialized (localStorage)');
  } catch (error) {
    console.error('❌ Web storage initialization error:', error);
  }
};

export const insertSentimentRecord = (valence, arousal, dominance, notes = '') => {
  try {
    return insert(KEYS.sentiment, {
      timestamp: new Date().toISOString(),
      valence,
      arousal,
      dominance,
      notes,
    });
  } catch (error) {
    console.error('❌ Error inserting sentiment record:', error);
    return null;
  }
};

export const insertVlogRecord = (videoUri, duration) => {
  const timestamp = new Date().toISOString();
  try {
    return insert(KEYS.vlog, { timestamp, video_uri: videoUri, duration });
  } catch (error) {
    // localStorage quota exceeded (webcam clips are stored as data URLs):
    // keep the record but drop the clip so the entry still saves.
    console.warn('⚠️ Could not store video clip, saving without it:', error);
    try {
      return insert(KEYS.vlog, { timestamp, video_uri: 'mock://web_video_too_large.webm', duration });
    } catch (error2) {
      console.error('❌ Error inserting vlog record:', error2);
      return null;
    }
  }
};

export const insertGpsRecord = (latitude, longitude, accuracy = null) => {
  try {
    return insert(KEYS.gps, {
      timestamp: new Date().toISOString(),
      latitude,
      longitude,
      accuracy,
    });
  } catch (error) {
    console.error('❌ Error inserting GPS record:', error);
    return null;
  }
};

export const getAllSentimentRecords = () => sortDesc(read(KEYS.sentiment));
export const getAllVlogRecords = () => sortDesc(read(KEYS.vlog));
export const getAllGpsRecords = () => sortDesc(read(KEYS.gps));

export const clearAllData = () => {
  Object.values(KEYS).forEach((key) => localStorage.removeItem(key));
  // 保留 SEEDED_KEY，清除後不會再自動塞回示範資料
};

export default null;
