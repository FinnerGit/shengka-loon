/**
 * 声荐小助手 - 获取 Cookie/Token 脚本 (http-request)
 * 拦截 https://xcx.myinyun.com:4438/napi/* 自动保存 Authorization / UA / Referer 到 $persistentStore
 */

const KEY_TOKEN = "sj_token";
const KEY_UA = "sj_ua";
const KEY_REFERER = "sj_referer";

function notify(title, subtitle, body) {
  if (typeof $notification !== "undefined") {
    $notification.post(title, subtitle || "", body || "");
  }
  console.log([title, subtitle, body].filter(Boolean).join(" | "));
}

(function captureCookie() {
  try {
    const reqHeaders = ($request && $request.headers) || {};
    const auth = reqHeaders["Authorization"] || reqHeaders["authorization"] || "";
    if (!auth || !auth.toLowerCase().startsWith("bearer ")) {
      return;
    }
    const token = auth.slice(7).trim();
    if (!token) return;

    const ua = reqHeaders["User-Agent"] || reqHeaders["user-agent"] || "";
    const referer = reqHeaders["Referer"] || reqHeaders["referer"] || "";

    const oldToken = $persistentStore.read(KEY_TOKEN) || "";
    $persistentStore.write(token, KEY_TOKEN);
    if (ua) $persistentStore.write(ua, KEY_UA);
    if (referer) $persistentStore.write(referer, KEY_REFERER);

    if (token !== oldToken) {
      notify("声荐小助手", "Cookie/Token 获取成功", "已保存最新凭据，每日任务将自动使用。");
    } else {
      console.log("声荐小助手 | Token 未变化，已跳过重复通知");
    }
  } catch (e) {
    console.log("声荐小助手 | 提取 Token 异常: " + String(e));
  } finally {
    $done({});
  }
})();
