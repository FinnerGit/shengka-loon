/**
 * 声荐小助手 - 每日任务脚本 (cron)
 * 从 $persistentStore 读取个人凭据，自动领取小红花与每日抽奖
 */

const BASE_URL = "https://xcx.myinyun.com:4438";
const DEFAULT_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.50 NetType/WIFI Language/zh_CN";
const DEFAULT_REFERER = "https://servicewechat.com/wxa25139b08fe6e2b6/23/page-frame.html";

const KEY_TOKEN = "sj_token";
const KEY_UA = "sj_ua";
const KEY_REFERER = "sj_referer";

const MAX_FLOWER_TIMES = 5;
const MAX_GIFT_TIMES = 5;

function notify(title, subtitle, body) {
  if (typeof $notification !== "undefined") {
    $notification.post(title, subtitle || "", body || "");
  }
  console.log([title, subtitle, body].filter(Boolean).join(" | "));
}

function getHeaders() {
  const token = $persistentStore.read(KEY_TOKEN) || "";
  const ua = $persistentStore.read(KEY_UA) || DEFAULT_UA;
  const referer = $persistentStore.read(KEY_REFERER) || DEFAULT_REFERER;
  return {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json",
    "User-Agent": ua,
    "Referer": referer,
  };
}

function request(options) {
  return new Promise((resolve, reject) => {
    const method = (options.method || "GET").toLowerCase();
    $httpClient[method](options, (error, response, data) => {
      if (error) return reject(error);
      resolve({ response, data });
    });
  });
}

async function getJSON(method, path, body) {
  const { response, data } = await request({
    method,
    url: `${BASE_URL}${path}`,
    headers: getHeaders(),
    body,
  });
  if (response && (response.status === 401 || response.status === 403)) {
    throw new Error(`凭据已失效 (HTTP ${response.status})，请重新打开「声荐小助手」小程序刷新 Cookie`);
  }
  try {
    return JSON.parse(data);
  } catch {
    return data;
  }
}

async function runFlowerLoop() {
  let success = 0;
  for (let i = 0; i < MAX_FLOWER_TIMES; i++) {
    const flowerTime = await getJSON("GET", "/napi/flower/time");
    if (flowerTime !== true) break;
    const result = await getJSON("POST", "/napi/flower/get", "{}");
    if (result === true) {
      success += 1;
    } else {
      return `小红花中断：${JSON.stringify(result)}`;
    }
  }
  if (success === 0) return "小红花今日不可领取或已领取";
  return `小红花领取成功 ${success} 次`;
}

async function runGiftLoop() {
  let success = 0;
  const prizes = [];
  for (let i = 0; i < MAX_GIFT_TIMES; i++) {
    const remain = await getJSON("GET", "/napi/gift/remainGiftNum");
    const count = Number(remain?.data || 0);
    if (count <= 0) break;
    const result = await getJSON("PUT", "/napi/gift", "{}");
    const prize = result?.data || {};
    const prizeName = prize.prizeName || "抽奖完成";
    const prizeNum = prize.prizeNum != null ? ` ×${prize.prizeNum}` : "";
    prizes.push(`${prizeName}${prizeNum}`);
    success += 1;
  }
  if (success === 0) return "每日抽奖今日已完成";
  return `每日抽奖成功 ${success} 次：${prizes.join("；")}`;
}

async function main() {
  const token = $persistentStore.read(KEY_TOKEN) || "";
  if (!token) {
    notify("声荐小助手", "尚未获取 Cookie/Token", "请先开启 MITM 并打开微信小程序「声荐小助手」触发自动抓取。");
    $done({});
    return;
  }
  try {
    const messages = [];
    messages.push(await runFlowerLoop());
    messages.push(await runGiftLoop());
    notify("声荐小助手", "每日任务完成", messages.join("\n"));
  } catch (e) {
    notify("声荐小助手", "每日任务失败", String(e));
  } finally {
    $done({});
  }
}

main();
