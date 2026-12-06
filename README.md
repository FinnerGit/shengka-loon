# 声荐小助手 Surge 模块（通用版）

适用于 **Surge iOS** 的通用版「声荐小助手」自动化模块：支持自动抓取个人微信 Token（Cookie），并定时完成**领取小红花**与**每日抽奖**。

## 文件说明

- `shengjian.sgmodule`：Surge 模块文件（含 `http-request` 抓包规则、`cron` 定时任务、`MITM` 域名）。
- `shengjian.js`：统一脚本（自动区分抓包写入 `$persistentStore` 与定时执行任务，不含任何个人隐私凭据）。

## 一键安装

在 Surge →「模块」→「安装新模块」中填入以下链接并启用：

```text
https://raw.githubusercontent.com/FinnerGit/shengka-loon/main/shengjian.sgmodule
```

或点击 Surge 一键安装链接：

`surge:///install-module?url=https%3A%2F%2Fraw.githubusercontent.com%2FFinnerGit%2Fshengka-loon%2Fmain%2Fshengjian.sgmodule`

## 使用步骤

1. **安装模块**：在 Surge →「模块」→「安装新模块」，输入 `shengjian.sgmodule` 的 Raw 链接并启用。
2. **开启 MITM**：确保 Surge 已开启 **MITM** 并已安装信任 Surge CA 证书。
3. **提取 Cookie/Token**：打开微信 → 进入「声荐小助手」小程序任意页面，收到 **「Cookie/Token 获取成功」** 通知即可。
4. **自动/手动签到**：模块默认每天 **10:00** 自动执行任务；也可在 Surge →「脚本」→「声荐小助手-每日任务」手动点击执行测试。

## 常见问题

- **提示「凭据已失效 (HTTP 401/403)」**：重新打开一次「声荐小助手」小程序即可自动刷新 Token。
- **无法触发抓取通知**：检查 Surge 首页是否已开启 MITM，以及 `[MITM]` 中是否包含 `xcx.myinyun.com:4438`。
