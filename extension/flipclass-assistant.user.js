// ==UserScript==
// @name         STUST Flipclass Assistant
// @namespace    https://github.com/Creeperlol/STUST-Flipclass-Assistant
// @version      2.5.9
// @description  FlipClass assignment overview: submitted / to do / overdue across all courses (follows the site language)
// @author       Creeperlol
// @license      CC-BY-NC-SA-4.0
// @match        https://flipclass.stust.edu.tw/*
// @match        https://webap.stust.edu.tw/courinfo/*
// @run-at       document-start
// @grant        none
// @homepageURL  https://github.com/Creeperlol/STUST-Flipclass-Assistant
// @updateURL    https://raw.githubusercontent.com/Creeperlol/STUST-Flipclass-Assistant/main/extension/flipclass-assistant.user.js
// @downloadURL  https://raw.githubusercontent.com/Creeperlol/STUST-Flipclass-Assistant/main/extension/flipclass-assistant.user.js
// ==/UserScript==

// 這個檔案同時是 Tampermonkey 使用者腳本，也是瀏覽器擴充功能的 content script。
(function () {
  'use strict';
  if (window.__fcaLoaded) return;
  window.__fcaLoaded = true;

  // ---------- 學校的課程大綱頁 ----------
  // FlipClass 的「我的課表」不知道上課時間，但課程資訊裡嵌的課程大綱（webap.stust.edu.tw）有。
  // 這裡只做一件事：被 FlipClass 用 iframe 打開時，把「上課教室(時間)」傳回去，其他什麼都不動。
  if (location.hostname === 'webap.stust.edu.tw') {
    const send = () => {
      if (window.parent === window) return;
      const txt = (document.body && document.body.textContent) || '';
      const part = (txt.split(/上課教室\s*[(（]\s*時間\s*[)）]/)[1] || '').split(/課程時數/)[0];
      const DAY = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 日: 7, 天: 7 };
      const slots = [];
      for (const m of part.matchAll(/週\s*([一二三四五六日天])\s*第\s*(\d+)\s*節\s*(?:[(（]([^)）]*)[)）])?/g)) {
        slots.push({ day: DAY[m[1]], p: +m[2], room: (m[3] || '').trim().slice(0, 40) });
      }
      const code = new URLSearchParams(location.search).get('subcode');
      window.parent.postMessage({ fcaTimetable: 1, code, slots }, 'https://flipclass.stust.edu.tw');
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', send); else send();
    return;
  }

  // ---------- 夜間模式 ----------
  // 不用整頁反轉：讀取網站自己的 CSS，把淺色背景換成深灰、深色文字換成淺色，
  // 圖片保持原樣。document-start 先鋪深色底，DOM 好了再產生完整的配色。
  const DARK_KEY = 'fca-dark';
  const NAV = ':is(nav.fs-sysbar,.fs-mobile-navbar nav.navbar)';
  const D = 'html[data-fca-dark]';
  const darkBase = document.createElement('style');
  darkBase.id = 'fca-dark-base';
  // 配色照 GitHub 深色主題：頁面 #0d1117、上方列 #010409、框線 #30363d、
  // 次要底色 #151b23、文字 #f0f6fc / #9198a1、連結 #4493f8
  darkBase.textContent = `
${D}{color-scheme:dark;background:#0d1117!important}
${D} body{background:#0d1117!important;color:#f0f6fc}
${D}:not([data-fca-ready]) body{visibility:hidden}
${D} :is(input,textarea,select){background-color:#0d1117;color:#f0f6fc;border-color:#3d444d}
${D} :is(input,textarea,select):focus{border-color:#1f6feb}
${D} :is(img:not(.fs-logo):not(.fs-user-info-photo),.img-container,.fs-banner){filter:brightness(.88)}
${D} .fs-banner{border-color:#30363d!important}
${D} ${NAV}{background:#010409!important;border-color:#30363d!important;border-width:0 0 1px!important;border-style:solid!important;
  box-shadow:none!important;background-image:none!important}
${D} ${NAV} :is(.navbar-brand,.navbar-nav>li>a,.navbar-toggle){color:#f0f6fc!important;background:transparent!important}
${D} ${NAV} :is(.navbar-brand,.navbar-nav>li>a,.navbar-toggle):is(:hover,:focus),
${D} ${NAV} .navbar-nav>.open>a{background:#151b23!important;color:#f0f6fc!important;outline:none}
${D} ${NAV} .dropdown-menu{background:#151b23!important;border:1px solid #3d444d!important;box-shadow:0 8px 24px rgba(1,4,9,.75)!important}
${D} ${NAV} .dropdown-menu>li>a{color:#f0f6fc!important}
${D} ${NAV} .dropdown-menu>li>a:is(:hover,:focus){background:#212830!important;color:#f0f6fc!important}
${D} ${NAV} .divider{background:#3d444d!important}
${D} ${NAV} :is(.navbar-collapse,.navbar-form){border-color:#30363d!important}
${D} .fca-about a{color:#d1d7e0!important}
${D} .fca-about a:hover{color:#fff!important}
.fca-theme:focus{outline:none}
.fca-about{position:absolute;right:16px;top:0;list-style:none}
html.fca-open #page-sysbar nav{position:relative;z-index:2147483647}  html.fca-open .fs-mobile-navbar{z-index:2147483647}
.fca-about a{display:block;padding:11px 0 10px;font-size:11px;line-height:14px;text-align:right;font-weight:500;
  color:#e6e6e6!important;text-shadow:0 1px 2px rgba(0,0,0,.6);text-decoration:none}
.fca-about a:hover{color:#fff!important;text-decoration:none}
@media (max-width:1599px){.fca-about{display:none!important}}
.fca-about-li>a{font-size:11px!important;opacity:.7}
.fca-about-li>a:hover{opacity:1}
nav.fca-tight li.fca-nav>a{padding-left:7px!important;padding-right:7px!important}
@media (min-width:1600px){.fca-about-li{display:none!important}}
.fca-hw{display:inline-flex;align-items:center;gap:8px;margin-left:12px;font-size:13px;font-weight:600;vertical-align:middle}
.fca-hw .t{padding:1px 8px;border:1px solid currentColor;font-size:12px;font-weight:700}
.fca-todo{color:#9a6700}.fca-missed{color:#cf222e}.fca-done{color:#1a7f37}.fca-sub{color:#59636e;font-weight:500}
${D} .fca-todo{color:#d29922!important}${D} .fca-missed{color:#f85149!important}${D} .fca-done{color:#3fb950!important}${D} .fca-sub{color:#9198a1!important}
:root tr.fca-row-todo>td{background:rgba(212,167,44,.13)!important}
:root tr.fca-row-missed>td{background:rgba(207,34,46,.09)!important}
:root tr.fca-row-todo>td:first-child{box-shadow:inset 3px 0 #d4a72c}
:root tr.fca-row-missed>td:first-child{box-shadow:inset 3px 0 #cf222e}
${D} tr.fca-row-todo>td{background:rgba(210,153,34,.14)!important}
${D} tr.fca-row-missed>td{background:rgba(248,81,73,.11)!important}
${D} .progress{background:#21262d!important;box-shadow:inset 0 1px 2px rgba(0,0,0,.4)!important}
${D} .progress .progress-bar{background-color:#1f6feb!important;color:#fff!important}
${D} .progress .progress-bar.progress-bar-success{background-color:#238636!important}
${D} .progress .progress-bar.progress-bar-info{background-color:#1f6feb!important}
${D} .progress .progress-bar.progress-bar-warning{background-color:#9e6a03!important}
${D} .progress .progress-bar.progress-bar-danger{background-color:#da3633!important}
${D} .progress .progress-bar.progress-bar-striped,${D} .progress.progress-striped .progress-bar{background-image:linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent)!important;background-size:40px 40px!important}
.fca-tt{text-align:left;font-size:12px;line-height:1.35;padding:4px 6px;margin:2px 0;background:rgba(212,167,44,.14);border-left:3px solid #d4a72c}
.fca-tt a{font-weight:600}
.fca-tt small{display:block;opacity:.75;font-size:11px}
.fca-tt-note{margin-left:12px;font-size:12px;opacity:.8}
/* 目前／下一堂課卡片：整列寬的置頂卡，右邊一塊 HUD 資訊欄（不蓋到縮圖），跟作業面板同一套風格 */
li.fca-now-li{--fc:#35c9c1;--fc-a:rgba(53,201,193,.4);--fc-b:rgba(53,201,193,.08)}
li.fca-next-li{--fc:#e0a800;--fc-a:rgba(224,168,0,.42);--fc-b:rgba(224,168,0,.07)}
${D} li.fca-next-li{--fc:#ffd23c;--fc-a:rgba(255,210,60,.38)}
li.col-md-6:is(.fca-now-li,.fca-next-li){width:100%}
/* 外框留內距，框線不會貼到標題、也包得住縮圖 */
li:is(.fca-now-li,.fca-next-li) .fs-imageEx{position:relative;border-radius:0!important;padding:10px 12px 10px 15px!important;margin:0 -12px 0 -15px!important;
  box-shadow:none!important;border:0!important;
  background:linear-gradient(90deg,var(--fc-b),transparent 60%)!important;
  clip-path:polygon(0 0,calc(100% - 16px) 0,100% 16px,100% 100%,0 100%)}
li:is(.fca-now-li,.fca-next-li) .fs-imageEx::before{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;
  border:1px solid var(--fc-a);border-left:3px solid var(--fc)}
/* 右上切角的斜線（跟外框同色） */
li:is(.fca-now-li,.fca-next-li) .fs-imageEx::after{z-index:3;content:"";position:absolute;right:0;top:0;width:16px;height:16px;pointer-events:none;
  background:linear-gradient(to top right,transparent calc(50% - 1.2px),var(--fc-a) calc(50% - 1.2px),var(--fc-a) 50%,transparent 50%)}
li:is(.fca-now-li,.fca-next-li) a.thumbnail{border-radius:0!important;margin-bottom:0!important}
li:is(.fca-now-li,.fca-next-li) .inline>div[style*="margin-left"]{margin-right:304px}
/* 右邊資訊欄：狀態＋教室 / 倒數（大字）/ 上課時間 / 進度 */
.fca-now{position:absolute;top:3px;right:12px;bottom:3px;width:280px;display:flex;flex-direction:column;justify-content:flex-start;gap:2px;overflow:hidden;
  padding:7px 24px 7px 58px;font-size:11px;line-height:15px;text-align:left;pointer-events:none;
  border-left:1px dashed var(--fc-a);
  font-family:system-ui,-apple-system,"Segoe UI","Microsoft JhengHei",sans-serif;animation:fca-now-in .45s cubic-bezier(.22,1,.36,1) both}
@keyframes fca-now-in{from{opacity:0;transform:translateX(10px)}}
.fca-now>*{position:relative;z-index:1}
.fca-now .r1{display:flex;align-items:center;gap:0;min-width:0;margin-top:5px}
/* 裝飾：小標、角落括號；底部斜紋條（上課中時兼進度條） */
.fca-now .cap{margin-top:auto;margin-bottom:-4px;padding-left:2px;font-size:9.5px;line-height:12px;font-weight:700;letter-spacing:2.2px;opacity:.5;text-transform:uppercase}
/* 左上／左下的括號：一組三個，高度相同，越後面橫線越短、線越細 */
.fca-now .brk{position:absolute;z-index:0;left:11px;display:flex;gap:4px}
.fca-now .brk.a{top:7px;align-items:flex-start}
.fca-now .brk.b{bottom:7px;align-items:flex-end}
.fca-now .brk i{display:block;border:0 solid var(--fc)}
.fca-now .brk i{box-sizing:border-box;height:16px}
.fca-now .brk i:nth-child(1){width:16px;border-left-width:4px}
.fca-now .brk i:nth-child(2){width:10px;border-left-width:3px}
.fca-now .brk i:nth-child(3){width:6px;border-left-width:2px}
/* 兩組括號中間：刻度尺（13 格刻度，間距 4px）＋正中間刻度上的小方塊＋直排小字 */
.fca-now .deco{position:absolute;z-index:0;left:11px;top:50%;height:49px;margin-top:-24px;width:40px;pointer-events:none}
.fca-now .deco .rule{position:absolute;left:1px;top:0;bottom:0;width:7px;
  background:linear-gradient(var(--fc-a),var(--fc-a)) 0 0/1px 100% no-repeat,repeating-linear-gradient(to bottom,var(--fc-a) 0 1px,transparent 1px 8px) 1px 0/6px 100% no-repeat!important}
.fca-now .deco .sq{position:absolute;left:-1px;top:22px;width:5px;height:5px;background:var(--fc)!important}
.fca-now .topo{--topo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 100' fill='none' stroke='white' stroke-width='.8'%3E%3Cpath stroke-opacity='1.00' d='M29.7 10.0C29.8 10.3 29.8 10.7 29.8 11.0C29.7 11.3 29.6 11.7 29.4 12.0C29.1 12.3 28.8 12.5 28.5 12.8C28.2 13.0 27.8 13.2 27.5 13.4C27.1 13.6 26.8 13.7 26.4 13.9C26.1 14.0 25.7 14.2 25.4 14.3C25.0 14.4 24.7 14.6 24.3 14.7C23.9 14.7 23.5 14.8 23.2 14.8C22.8 14.9 22.4 14.8 22.0 14.8C21.6 14.8 21.3 14.7 20.9 14.6C20.6 14.5 20.2 14.4 19.9 14.3C19.5 14.2 19.2 14.1 18.9 14.0C18.6 13.9 18.2 13.8 17.9 13.6C17.6 13.5 17.2 13.3 16.9 13.1C16.7 12.9 16.4 12.7 16.2 12.5C16.0 12.2 15.9 11.9 15.8 11.7C15.7 11.4 15.7 11.1 15.6 10.8C15.6 10.6 15.6 10.3 15.6 10.0C15.6 9.7 15.5 9.4 15.5 9.2C15.5 8.9 15.5 8.6 15.5 8.2C15.5 7.9 15.5 7.6 15.6 7.2C15.7 6.9 15.8 6.6 16.0 6.3C16.3 6.0 16.6 5.7 16.9 5.5C17.3 5.3 17.7 5.2 18.2 5.1C18.6 5.0 19.1 5.0 19.5 5.0C20.0 5.0 20.4 5.0 20.8 5.0C21.2 5.1 21.6 5.2 22.0 5.2C22.4 5.3 22.7 5.4 23.1 5.5C23.4 5.6 23.8 5.7 24.1 5.8C24.4 5.9 24.6 6.1 24.9 6.3C25.2 6.4 25.4 6.6 25.6 6.8C25.9 6.9 26.1 7.1 26.4 7.3C26.6 7.5 26.9 7.6 27.1 7.8C27.4 8.0 27.8 8.1 28.1 8.4C28.4 8.6 28.7 8.8 29.0 9.1C29.3 9.4 29.5 9.7 29.7 10.0Z'/%3E%3Cpath stroke-opacity='0.91' d='M43.7 10.0C43.8 10.9 43.5 11.9 43.1 12.8C42.7 13.6 41.9 14.4 41.2 15.2C40.5 15.9 39.5 16.5 38.7 17.1C37.8 17.7 37.0 18.3 36.1 18.8C35.3 19.3 34.5 19.8 33.6 20.3C32.8 20.7 31.9 21.2 31.0 21.6C30.1 21.9 29.1 22.3 28.1 22.5C27.1 22.7 26.1 22.8 25.1 22.8C24.0 22.8 23.0 22.7 22.0 22.6C21.0 22.5 20.1 22.3 19.1 22.1C18.2 22.0 17.2 21.8 16.3 21.6C15.3 21.4 14.4 21.2 13.4 21.0C12.5 20.7 11.5 20.4 10.7 20.0C9.8 19.6 8.9 19.1 8.3 18.5C7.6 18.0 7.1 17.3 6.6 16.6C6.2 15.9 5.9 15.1 5.7 14.4C5.4 13.7 5.3 13.0 5.0 12.2C4.8 11.5 4.5 10.8 4.3 10.0C4.0 9.2 3.6 8.4 3.4 7.6C3.2 6.7 2.9 5.8 2.9 4.9C2.9 3.9 3.0 2.9 3.5 2.1C3.9 1.2 4.6 0.4 5.4 -0.3C6.3 -1.0 7.4 -1.5 8.5 -1.9C9.7 -2.3 11.0 -2.5 12.2 -2.6C13.4 -2.8 14.6 -2.7 15.7 -2.7C16.9 -2.7 18.0 -2.6 19.0 -2.5C20.1 -2.5 21.0 -2.3 22.0 -2.2C23.0 -2.0 23.9 -1.9 24.8 -1.6C25.6 -1.4 26.5 -1.1 27.3 -0.8C28.1 -0.4 28.8 -0.1 29.6 0.3C30.3 0.7 31.0 1.0 31.7 1.4C32.5 1.7 33.3 2.1 34.2 2.4C35.1 2.8 36.1 3.1 37.1 3.5C38.1 4.0 39.2 4.5 40.1 5.1C41.0 5.7 42.0 6.5 42.6 7.3C43.2 8.1 43.6 9.1 43.7 10.0Z'/%3E%3Cpath stroke-opacity='0.82' d='M57.3 10.0C57.0 11.5 56.0 13.0 55.0 14.3C54.1 15.6 52.7 16.8 51.5 18.0C50.3 19.1 49.1 20.1 47.9 21.1C46.7 22.1 45.7 23.0 44.5 24.0C43.3 24.9 42.2 25.9 40.9 26.7C39.6 27.5 38.2 28.2 36.7 28.8C35.1 29.4 33.5 29.8 31.8 30.0C30.2 30.3 28.5 30.3 26.8 30.3C25.2 30.3 23.6 30.1 22.0 30.0C20.4 29.9 18.9 29.8 17.3 29.7C15.7 29.5 14.2 29.4 12.6 29.2C11.0 29.0 9.3 28.7 7.8 28.3C6.2 27.8 4.7 27.2 3.4 26.4C2.1 25.7 0.9 24.7 -0.0 23.7C-1.0 22.7 -1.7 21.5 -2.4 20.4C-3.1 19.3 -3.6 18.2 -4.3 17.1C-5.0 16.0 -5.6 14.9 -6.4 13.7C-7.2 12.5 -8.2 11.3 -8.9 10.0C-9.7 8.7 -10.6 7.2 -11.0 5.7C-11.4 4.2 -11.6 2.5 -11.3 1.0C-11.0 -0.5 -10.2 -2.1 -9.1 -3.3C-8.0 -4.6 -6.3 -5.7 -4.6 -6.5C-2.8 -7.3 -0.7 -7.9 1.3 -8.3C3.2 -8.7 5.3 -8.9 7.2 -9.0C9.0 -9.2 10.8 -9.2 12.5 -9.2C14.3 -9.3 15.9 -9.3 17.4 -9.2C19.0 -9.1 20.5 -9.1 22.0 -8.9C23.5 -8.7 24.9 -8.4 26.3 -8.1C27.7 -7.8 29.0 -7.3 30.3 -6.9C31.6 -6.5 32.9 -6.1 34.2 -5.7C35.6 -5.3 37.0 -5.0 38.6 -4.6C40.2 -4.3 41.9 -4.0 43.7 -3.5C45.5 -3.0 47.6 -2.5 49.4 -1.7C51.2 -0.9 53.1 0.1 54.4 1.3C55.7 2.5 56.8 3.9 57.2 5.4C57.7 6.9 57.7 8.5 57.3 10.0Z'/%3E%3Cpath stroke-opacity='0.73' d='M68.8 10.0C67.8 12.0 66.3 13.9 64.9 15.6C63.6 17.4 62.1 18.9 60.8 20.5C59.5 22.0 58.4 23.5 57.1 25.0C55.8 26.5 54.6 28.0 53.2 29.4C51.7 30.7 50.1 32.1 48.2 33.1C46.4 34.2 44.2 35.1 42.0 35.7C39.9 36.4 37.5 36.7 35.2 36.9C33.0 37.2 30.7 37.2 28.5 37.3C26.3 37.4 24.2 37.4 22.0 37.5C19.8 37.5 17.7 37.6 15.4 37.6C13.2 37.5 10.9 37.5 8.7 37.2C6.4 36.8 4.1 36.3 2.1 35.5C0.1 34.7 -1.8 33.6 -3.5 32.5C-5.1 31.3 -6.4 29.9 -7.8 28.5C-9.1 27.1 -10.2 25.7 -11.5 24.3C-12.8 22.9 -14.1 21.6 -15.6 20.1C-17.1 18.7 -18.9 17.2 -20.5 15.5C-22.0 13.9 -23.9 12.0 -25.0 10.0C-26.1 8.0 -27.2 5.7 -27.3 3.6C-27.4 1.4 -26.8 -0.9 -25.7 -2.9C-24.5 -4.8 -22.5 -6.6 -20.3 -8.1C-18.1 -9.5 -15.2 -10.6 -12.5 -11.4C-9.9 -12.3 -6.9 -12.8 -4.3 -13.2C-1.7 -13.7 0.8 -13.9 3.1 -14.2C5.5 -14.5 7.6 -14.7 9.8 -14.9C11.9 -15.0 14.0 -15.2 16.0 -15.2C18.0 -15.3 20.0 -15.2 22.0 -15.0C24.0 -14.9 25.9 -14.6 27.8 -14.3C29.7 -14.0 31.5 -13.7 33.5 -13.4C35.5 -13.2 37.5 -13.0 39.8 -12.8C42.1 -12.7 44.6 -12.6 47.3 -12.3C50.0 -12.0 53.0 -11.7 55.8 -11.0C58.5 -10.3 61.5 -9.2 63.8 -7.9C66.0 -6.5 68.0 -4.6 69.2 -2.7C70.4 -0.8 70.8 1.5 70.8 3.6C70.7 5.7 69.8 8.0 68.8 10.0Z'/%3E%3Cpath stroke-opacity='0.64' d='M77.8 10.0C76.5 12.4 75.0 14.6 73.8 16.8C72.6 18.9 71.6 21.0 70.4 23.1C69.3 25.1 68.4 27.3 67.0 29.2C65.6 31.2 64.1 33.3 62.1 34.9C60.1 36.6 57.7 38.1 55.2 39.3C52.6 40.5 49.7 41.2 46.9 41.9C44.1 42.6 41.1 42.9 38.3 43.3C35.6 43.7 32.9 43.9 30.2 44.3C27.4 44.6 24.8 45.1 22.0 45.3C19.2 45.6 16.3 46.0 13.5 45.9C10.6 45.9 7.5 45.7 4.8 45.0C2.0 44.4 -0.7 43.4 -3.1 42.3C-5.6 41.1 -7.7 39.5 -9.8 38.1C-11.9 36.6 -13.7 35.0 -15.8 33.5C-17.9 32.0 -20.0 30.5 -22.4 29.0C-24.8 27.4 -27.6 25.9 -30.1 24.1C-32.7 22.2 -35.8 20.2 -37.9 17.8C-40.1 15.5 -42.2 12.7 -43.0 10.0C-43.9 7.3 -44.0 4.2 -43.0 1.5C-42.1 -1.2 -40.0 -3.9 -37.5 -6.0C-35.0 -8.2 -31.5 -10.0 -28.2 -11.5C-24.9 -12.9 -21.2 -13.9 -17.9 -14.8C-14.6 -15.7 -11.4 -16.3 -8.5 -16.9C-5.6 -17.6 -2.9 -18.1 -0.3 -18.7C2.3 -19.2 4.7 -19.7 7.2 -20.1C9.7 -20.5 12.1 -20.8 14.6 -21.0C17.1 -21.2 19.5 -21.2 22.0 -21.2C24.5 -21.2 26.8 -21.1 29.4 -21.2C32.0 -21.3 34.6 -21.4 37.5 -21.6C40.5 -21.8 43.7 -22.2 47.2 -22.3C50.7 -22.4 54.7 -22.6 58.4 -22.2C62.2 -21.7 66.4 -21.0 69.7 -19.6C73.0 -18.3 76.2 -16.3 78.3 -14.1C80.3 -11.8 81.6 -8.9 82.1 -6.2C82.7 -3.5 82.1 -0.5 81.3 2.3C80.6 5.0 79.0 7.6 77.8 10.0Z'/%3E%3Cpath stroke-opacity='0.55' d='M85.8 10.0C84.9 12.8 84.2 15.4 83.5 18.0C82.8 20.7 82.4 23.4 81.4 26.0C80.4 28.6 79.3 31.4 77.5 33.7C75.7 36.1 73.2 38.4 70.5 40.2C67.8 42.0 64.4 43.4 61.2 44.6C57.9 45.8 54.4 46.5 51.1 47.3C47.8 48.1 44.6 48.7 41.4 49.5C38.2 50.2 35.2 51.0 31.9 51.7C28.7 52.5 25.4 53.3 22.0 53.7C18.6 54.1 14.9 54.4 11.5 54.2C8.0 54.0 4.5 53.2 1.2 52.3C-2.0 51.3 -5.0 49.9 -8.0 48.5C-11.0 47.1 -13.6 45.5 -16.6 44.0C-19.5 42.6 -22.5 41.2 -25.9 39.8C-29.3 38.3 -33.2 37.0 -37.0 35.2C-40.7 33.4 -45.1 31.5 -48.5 29.0C-51.9 26.5 -55.4 23.5 -57.3 20.4C-59.2 17.2 -60.3 13.4 -59.9 10.0C-59.5 6.6 -57.6 2.9 -55.1 -0.1C-52.5 -3.1 -48.5 -5.8 -44.8 -8.0C-41.0 -10.2 -36.5 -11.8 -32.6 -13.3C-28.7 -14.8 -24.9 -15.9 -21.5 -17.0C-18.0 -18.1 -15.1 -19.1 -12.1 -20.1C-9.2 -21.1 -6.6 -22.2 -3.8 -23.1C-1.0 -23.9 1.8 -24.8 4.6 -25.5C7.4 -26.1 10.3 -26.6 13.2 -27.1C16.1 -27.6 18.9 -27.9 22.0 -28.4C25.1 -28.9 28.1 -29.6 31.6 -30.3C35.1 -31.0 38.8 -32.1 43.0 -32.8C47.2 -33.5 52.0 -34.4 56.7 -34.5C61.4 -34.6 66.7 -34.5 71.1 -33.4C75.6 -32.3 80.1 -30.4 83.2 -28.1C86.4 -25.7 88.8 -22.4 90.2 -19.2C91.5 -15.9 91.6 -12.1 91.4 -8.7C91.2 -5.3 89.8 -1.9 88.9 1.3C88.0 4.4 86.7 7.2 85.8 10.0Z'/%3E%3Cpath stroke-opacity='0.46' d='M95.3 10.0C95.2 13.2 95.7 16.4 95.4 19.6C95.1 22.8 94.7 26.2 93.4 29.2C92.0 32.3 89.9 35.4 87.2 37.9C84.6 40.4 81.0 42.6 77.4 44.4C73.9 46.3 69.8 47.6 66.1 48.9C62.4 50.2 58.7 51.2 55.1 52.5C51.5 53.7 48.2 54.9 44.7 56.2C41.2 57.4 37.7 58.9 33.9 59.9C30.1 60.9 26.0 61.9 22.0 62.2C18.0 62.5 13.7 62.3 9.7 61.8C5.6 61.3 1.7 60.1 -2.1 59.1C-5.9 58.0 -9.4 56.5 -13.4 55.4C-17.3 54.2 -21.1 53.1 -25.5 52.0C-30.0 50.8 -35.0 50.0 -40.0 48.5C-45.0 47.1 -50.8 45.5 -55.6 43.2C-60.4 40.9 -65.5 37.9 -68.7 34.5C-71.9 31.0 -74.3 26.7 -74.7 22.6C-75.2 18.6 -73.8 13.9 -71.5 10.0C-69.2 6.1 -65.0 2.3 -60.9 -0.8C-56.9 -3.9 -51.7 -6.5 -47.3 -8.7C-43.0 -10.9 -38.5 -12.6 -34.8 -14.3C-31.0 -16.0 -27.8 -17.5 -24.7 -19.0C-21.6 -20.6 -19.0 -22.2 -16.1 -23.7C-13.3 -25.1 -10.5 -26.6 -7.5 -27.9C-4.6 -29.2 -1.5 -30.3 1.7 -31.4C4.8 -32.5 8.0 -33.3 11.4 -34.5C14.8 -35.6 18.1 -36.8 22.0 -38.2C25.9 -39.7 29.9 -41.5 34.6 -43.0C39.3 -44.5 44.7 -46.3 50.1 -47.2C55.6 -48.1 61.9 -48.8 67.4 -48.3C72.9 -47.7 78.8 -46.3 83.1 -44.0C87.5 -41.7 91.3 -38.2 93.7 -34.6C96.2 -31.0 97.2 -26.5 97.8 -22.4C98.4 -18.4 97.6 -14.1 97.3 -10.3C96.9 -6.5 96.0 -3.0 95.7 0.4C95.4 3.8 95.3 6.8 95.3 10.0Z'/%3E%3Cpath stroke-opacity='0.37' d='M107.8 10.0C108.5 13.7 109.2 17.6 108.6 21.3C108.1 25.0 106.6 28.9 104.3 32.2C102.0 35.5 98.4 38.5 94.7 41.1C91.1 43.7 86.5 45.7 82.5 47.6C78.5 49.6 74.3 51.1 70.5 52.8C66.7 54.6 63.2 56.3 59.5 58.1C55.8 60.0 52.4 62.1 48.4 63.8C44.5 65.5 40.3 67.2 35.9 68.3C31.5 69.3 26.7 69.9 22.0 70.1C17.3 70.2 12.6 69.6 8.0 69.0C3.3 68.5 -1.1 67.4 -5.9 66.8C-10.7 66.1 -15.4 65.5 -20.8 64.9C-26.2 64.4 -32.2 64.2 -38.4 63.3C-44.6 62.5 -51.9 61.7 -58.1 59.8C-64.3 57.9 -71.2 55.3 -75.8 51.8C-80.5 48.4 -84.5 43.8 -86.1 39.1C-87.7 34.5 -87.3 28.9 -85.5 24.0C-83.8 19.2 -79.6 14.1 -75.5 10.0C-71.4 5.9 -65.7 2.3 -61.0 -0.8C-56.4 -4.0 -51.5 -6.3 -47.5 -8.7C-43.5 -11.1 -40.2 -13.1 -37.1 -15.3C-34.0 -17.4 -31.7 -19.6 -29.0 -21.7C-26.3 -23.8 -23.9 -26.0 -21.0 -28.0C-18.2 -30.0 -15.2 -31.8 -12.0 -33.6C-8.8 -35.4 -5.5 -37.0 -2.0 -38.8C1.5 -40.7 5.0 -42.6 9.0 -44.8C13.0 -47.0 17.1 -49.7 22.0 -52.1C26.9 -54.6 32.5 -57.5 38.5 -59.4C44.5 -61.2 51.5 -63.0 58.0 -63.3C64.5 -63.5 71.6 -62.8 77.2 -60.9C82.9 -58.9 88.1 -55.5 91.9 -51.7C95.6 -47.9 98.0 -42.8 99.6 -38.3C101.3 -33.7 101.4 -28.6 101.9 -24.2C102.4 -19.8 102.2 -15.6 102.7 -11.7C103.1 -7.9 103.9 -4.4 104.8 -0.8C105.6 2.8 107.2 6.3 107.8 10.0Z'/%3E%3Cpath stroke-opacity='0.28' d='M122.2 10.0C122.7 14.2 122.3 18.8 120.6 22.9C118.9 26.9 115.6 30.9 112.1 34.3C108.5 37.7 103.7 40.5 99.5 43.1C95.2 45.8 90.7 47.9 86.7 50.2C82.7 52.6 79.2 54.8 75.5 57.2C71.9 59.7 68.6 62.4 64.8 64.9C60.9 67.3 56.9 70.0 52.4 71.9C47.9 73.8 42.8 75.3 37.8 76.3C32.7 77.3 27.3 77.5 22.0 77.7C16.7 77.9 11.5 77.5 5.9 77.5C0.4 77.5 -5.1 77.6 -11.4 77.9C-17.6 78.1 -24.4 78.9 -31.7 78.9C-39.0 78.9 -47.4 79.2 -55.1 78.0C-62.7 76.9 -71.2 75.0 -77.5 71.8C-83.7 68.7 -89.5 64.0 -92.6 59.0C-95.6 54.0 -96.5 47.5 -95.6 41.7C-94.7 35.9 -91.0 29.5 -87.2 24.3C-83.3 19.0 -77.4 14.1 -72.6 10.0C-67.9 5.9 -62.6 2.6 -58.5 -0.5C-54.5 -3.7 -51.3 -6.2 -48.4 -9.0C-45.6 -11.8 -43.8 -14.4 -41.6 -17.2C-39.4 -19.9 -37.5 -22.8 -35.1 -25.5C-32.7 -28.2 -30.1 -30.9 -27.2 -33.4C-24.3 -36.0 -21.1 -38.4 -17.8 -41.0C-14.4 -43.7 -11.1 -46.3 -7.2 -49.4C-3.3 -52.5 0.6 -56.0 5.5 -59.5C10.3 -62.9 15.8 -67.0 22.0 -70.0C28.2 -73.0 35.6 -76.1 42.8 -77.4C50.0 -78.6 58.2 -78.9 65.1 -77.6C71.9 -76.3 78.8 -73.2 84.0 -69.5C89.1 -65.8 93.1 -60.4 96.1 -55.4C99.1 -50.4 100.4 -44.7 102.1 -39.8C103.7 -34.8 104.3 -30.1 105.8 -25.9C107.3 -21.6 109.1 -17.9 111.1 -14.0C113.0 -10.1 115.9 -6.5 117.7 -2.5C119.6 1.5 121.8 5.8 122.2 10.0Z'/%3E%3Cpath stroke-opacity='0.70' d='M154.6 58.0C154.5 58.2 154.5 58.4 154.3 58.6C154.2 58.7 154.1 58.9 154.0 59.1C153.8 59.2 153.7 59.4 153.5 59.5C153.4 59.6 153.2 59.8 153.1 59.9C152.9 60.0 152.8 60.2 152.6 60.3C152.4 60.4 152.2 60.5 152.0 60.6C151.8 60.7 151.6 60.7 151.4 60.8C151.1 60.8 150.9 60.8 150.7 60.8C150.4 60.8 150.2 60.8 150.0 60.8C149.8 60.8 149.6 60.8 149.3 60.8C149.1 60.7 148.9 60.7 148.7 60.7C148.5 60.6 148.2 60.6 148.0 60.5C147.8 60.5 147.6 60.4 147.4 60.3C147.3 60.2 147.1 60.0 147.0 59.9C146.8 59.8 146.7 59.6 146.6 59.4C146.5 59.3 146.4 59.1 146.3 59.0C146.3 58.8 146.2 58.7 146.1 58.5C146.0 58.3 145.9 58.2 145.8 58.0C145.8 57.8 145.7 57.6 145.7 57.4C145.6 57.2 145.6 57.0 145.7 56.8C145.7 56.6 145.8 56.4 146.0 56.3C146.1 56.1 146.3 56.0 146.5 55.8C146.7 55.7 147.0 55.6 147.2 55.6C147.5 55.5 147.7 55.4 148.0 55.4C148.2 55.4 148.5 55.3 148.7 55.3C148.9 55.3 149.1 55.3 149.4 55.3C149.6 55.3 149.8 55.3 150.0 55.3C150.2 55.3 150.4 55.3 150.6 55.4C150.8 55.4 151.0 55.5 151.2 55.5C151.4 55.6 151.6 55.7 151.8 55.7C152.0 55.8 152.2 55.8 152.4 55.9C152.6 56.0 152.8 56.0 153.0 56.1C153.2 56.2 153.5 56.3 153.7 56.4C153.9 56.6 154.1 56.7 154.2 56.9C154.4 57.0 154.5 57.2 154.6 57.4C154.6 57.6 154.6 57.8 154.6 58.0Z'/%3E%3Cpath stroke-opacity='0.55' d='M161.7 58.0C161.5 58.5 161.2 59.0 161.0 59.4C160.7 59.9 160.4 60.3 160.1 60.7C159.8 61.2 159.6 61.6 159.3 62.0C158.9 62.4 158.6 62.7 158.2 63.1C157.8 63.5 157.4 63.8 156.9 64.1C156.4 64.4 155.9 64.6 155.3 64.8C154.7 65.0 154.1 65.1 153.5 65.2C153.0 65.3 152.4 65.4 151.8 65.4C151.2 65.5 150.6 65.5 150.0 65.5C149.4 65.5 148.8 65.5 148.2 65.5C147.6 65.4 147.0 65.4 146.4 65.3C145.8 65.2 145.2 65.0 144.7 64.8C144.2 64.6 143.7 64.3 143.2 64.0C142.8 63.7 142.4 63.3 142.0 63.0C141.7 62.6 141.3 62.2 141.0 61.8C140.7 61.5 140.3 61.1 140.0 60.7C139.6 60.3 139.3 59.9 138.9 59.4C138.6 59.0 138.3 58.5 138.1 58.0C137.9 57.5 137.8 56.9 137.9 56.4C137.9 55.9 138.1 55.3 138.4 54.9C138.6 54.4 139.1 53.9 139.6 53.6C140.1 53.2 140.7 52.9 141.3 52.6C141.9 52.3 142.5 52.1 143.1 51.9C143.7 51.8 144.3 51.6 144.9 51.5C145.5 51.4 146.1 51.2 146.6 51.1C147.2 51.1 147.8 51.0 148.3 50.9C148.9 50.9 149.4 50.9 150.0 50.9C150.6 51.0 151.1 51.0 151.6 51.1C152.2 51.2 152.7 51.2 153.3 51.3C153.8 51.4 154.4 51.5 155.0 51.6C155.6 51.7 156.2 51.8 156.8 52.0C157.4 52.1 158.1 52.3 158.7 52.6C159.3 52.8 160.0 53.1 160.4 53.5C160.9 53.9 161.3 54.4 161.6 54.9C161.8 55.4 162.0 55.9 162.0 56.4C162.0 57.0 161.8 57.5 161.7 58.0Z'/%3E%3Cpath stroke-opacity='0.40' d='M167.9 58.0C167.7 58.8 167.4 59.5 167.2 60.2C166.9 61.0 166.6 61.7 166.3 62.4C165.9 63.1 165.6 63.8 165.1 64.5C164.6 65.1 164.1 65.8 163.4 66.3C162.7 66.9 161.9 67.4 161.1 67.8C160.3 68.2 159.3 68.5 158.4 68.8C157.5 69.1 156.6 69.3 155.7 69.5C154.7 69.7 153.8 69.8 152.9 70.0C151.9 70.1 151.0 70.3 150.0 70.3C149.0 70.4 148.0 70.4 147.1 70.3C146.1 70.3 145.1 70.1 144.2 69.9C143.2 69.7 142.3 69.3 141.5 68.9C140.6 68.5 139.9 68.1 139.1 67.6C138.4 67.1 137.7 66.6 137.0 66.1C136.3 65.6 135.6 65.0 134.9 64.5C134.1 63.9 133.4 63.3 132.7 62.7C132.0 62.0 131.3 61.3 130.8 60.5C130.4 59.7 130.0 58.8 129.8 58.0C129.7 57.2 129.8 56.2 130.2 55.4C130.5 54.6 131.1 53.8 131.8 53.1C132.4 52.4 133.3 51.8 134.2 51.2C135.0 50.7 136.0 50.3 136.9 49.8C137.8 49.4 138.7 49.1 139.5 48.8C140.4 48.4 141.2 48.1 142.1 47.8C142.9 47.6 143.8 47.3 144.7 47.1C145.5 46.9 146.4 46.8 147.3 46.7C148.2 46.6 149.1 46.6 150.0 46.5C150.9 46.5 151.8 46.5 152.7 46.5C153.7 46.5 154.6 46.6 155.6 46.6C156.6 46.6 157.7 46.7 158.7 46.8C159.8 46.9 161.0 47.1 162.0 47.4C163.1 47.7 164.2 48.1 165.1 48.6C166.0 49.2 166.8 49.9 167.3 50.6C167.9 51.3 168.2 52.2 168.4 53.0C168.6 53.9 168.6 54.8 168.5 55.6C168.4 56.4 168.2 57.2 167.9 58.0Z'/%3E%3C/svg%3E");position:absolute;z-index:0;left:0;top:0;width:200px;height:100px;pointer-events:none;opacity:.2;background:var(--fc)!important;
  -webkit-mask:var(--topo) 0 0/100% 100% no-repeat,radial-gradient(110% 110% at 0 0,#000 40%,transparent 100%);-webkit-mask-composite:source-in;
  mask:var(--topo) 0 0/100% 100% no-repeat,radial-gradient(110% 110% at 0 0,#000 40%,transparent 100%);mask-composite:intersect}
.fca-now .deco b{position:absolute;left:12px;top:50%;transform:translateY(-50%) scale(.75);transform-origin:left center;writing-mode:vertical-rl;
  font:700 10px/10px Arial,"Segoe UI",sans-serif;letter-spacing:1.6px;color:var(--fc)!important;opacity:.6}
.fca-now .brk.a i:nth-child(1){border-top-width:4px}.fca-now .brk.a i:nth-child(2){border-top-width:3px}.fca-now .brk.a i:nth-child(3){border-top-width:2px}
.fca-now .brk.b i:nth-child(1){border-bottom-width:4px}.fca-now .brk.b i:nth-child(2){border-bottom-width:3px}.fca-now .brk.b i:nth-child(3){border-bottom-width:2px}
.fca-now .tag,.fca-now .room{border-radius:0!important}
/* 狀態＋教室合成一顆：外面一圈框，左半實心、右半鏤空 */
.fca-now .pill{display:inline-flex;align-items:stretch;border:1px solid var(--fc)!important;border-radius:0!important}
.fca-now .tag{display:inline-flex;align-items:center;gap:5px;padding:1px 7px;background:var(--fc)!important;color:#111!important;border:0!important;
  font-size:10.5px;line-height:16px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;white-space:nowrap}
.fca-now .dot{flex:none;width:5px;height:5px;background:#111!important}
.fca-now .room{display:inline-flex;align-items:center;padding:0 9px 0 6px;color:var(--fc)!important;background:transparent!important;
  font-size:10.5px;line-height:16px;font-weight:700;letter-spacing:.8px;white-space:nowrap}
.fca-now .cd{font-size:20px;line-height:24px;font-weight:700;color:var(--fc)!important;letter-spacing:.5px;white-space:nowrap;font-variant-numeric:tabular-nums}
.fca-now .t{font-size:12px;line-height:16px;opacity:.7;letter-spacing:.8px;white-space:nowrap;font-variant-numeric:tabular-nums}
.fca-now .t b{font-weight:700}
.fca-now .r3{display:flex;align-items:center;gap:10px}
.fca-now .bar{flex:1;min-width:20px;margin-right:-14px;height:6px;background:repeating-linear-gradient(-45deg,var(--fc-a) 0 2px,transparent 2px 6px)!important}
.fca-now .bar i{display:block;height:100%;background:var(--fc)!important;box-shadow:0 0 3px var(--fc);transform-origin:left;animation:fca-bar .8s cubic-bezier(.22,1,.36,1) .15s both}
@keyframes fca-bar{from{transform:scaleX(0)}}
.fca-now.still,.fca-now.still .bar i{animation:none}
@media (max-width:560px){
  li:is(.fca-now-li,.fca-next-li) .inline>div[style*="margin-left"]{margin-right:0}
  .fca-now{position:relative;top:auto;right:auto;bottom:auto;width:auto;clear:both;margin-top:10px;border-left:0;border-top:1px dashed var(--fc-a);padding:10px 4px 0}
  .fca-now .brk,.fca-now .deco,.fca-now .topo{display:none}
}
@media (prefers-reduced-motion:reduce){.fca-now,.fca-now .bar i{animation:none}}
.fca-nav-urgent{display:inline-block;min-width:16px;padding:0 4px;margin-left:4px;border-radius:8px;background:#f85149;color:#fff;
  font-size:11px;line-height:16px;text-align:center;font-weight:700;vertical-align:1px}`;
  (document.head || document.documentElement).appendChild(darkBase);

  // 顏色換算（HSL）
  let colorCtx = null;
  const colorMemo = new Map();
  function parseColor(v) {
    v = (v || '').trim();
    if (colorMemo.has(v)) return colorMemo.get(v);
    const c = parseColorRaw(v);
    colorMemo.set(v, c);
    return c;
  }
  function parseColorRaw(v) {
    if (!v || /^(inherit|initial|unset|revert|currentcolor|transparent|none)$/i.test(v) || v.includes('var(')) return null;
    colorCtx = colorCtx || document.createElement('canvas').getContext('2d');
    colorCtx.fillStyle = '#010203';
    colorCtx.fillStyle = v;
    const o = colorCtx.fillStyle;
    if (o === '#010203' && !/^#010203$/i.test(v)) return null;
    if (o[0] === '#') return [parseInt(o.slice(1, 3), 16), parseInt(o.slice(3, 5), 16), parseInt(o.slice(5, 7), 16), 1];
    const m = o.match(/[\d.]+/g).map(Number);
    return [m[0], m[1], m[2], m.length > 3 ? m[3] : 1];
  }
  function toHsl([r, g, b]) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
  }
  const hsla = (h, s, l, a) => `hsla(${h.toFixed(0)},${(s * 100).toFixed(1)}%,${(l * 100).toFixed(1)}%,${a})`;
  // 沒什麼彩度的顏色一律用 GitHub 的藍灰色調（色相 215）
  const neutral = (h, s) => (s < 0.15 ? [215, 0.2] : [h, Math.min(s, 0.45)]);
  function mapBg(c) { // 淺色背景 → #0d1117 / #151b23 / #212830；本來就深的（按鈕）不動
    const [h0, s0, l] = toHsl(c);
    if (l < 0.55) return null;
    const [h, s] = neutral(h0, s0);
    return hsla(h, s0 < 0.15 ? s : s * 0.5, Math.min(0.07 + (1 - l) * 1.1, 0.2), c[3]);
  }
  function mapFg(c) { // 深色文字 → #f0f6fc（主要）/ #9198a1（次要）；彩色文字（連結）→ 像 #4493f8
    const [h, s, l] = toHsl(c);
    if (l > 0.62) return null;
    if (s > 0.3) return hsla(h, Math.min(s * 1.4, 0.9), Math.max(0.58, Math.min(0.72, 0.62 + (0.45 - l) * 0.3)), c[3]);
    const nl = l < 0.3 ? 0.96 - l * 0.4 : 0.6;
    // 只留一點點藍灰色調，避免文字看起來偏藍
    return hsla(215, l < 0.3 ? 0.12 : 0.06, nl, c[3]);
  }
  function mapBorder(c) { // 淺色框線 → #30363d
    const [h0, s0, l] = toHsl(c);
    if (l < 0.5) return null;
    const [h, s] = s0 < 0.15 ? [213, 0.12] : [h0, s0 * 0.4];
    return hsla(h, s, Math.min(0.21 + (1 - l) * 0.2, 0.27), c[3]);
  }
  const MAPS = [
    ['background-color', mapBg], ['color', mapFg],
    ['border-top-color', mapBorder], ['border-right-color', mapBorder],
    ['border-bottom-color', mapBorder], ['border-left-color', mapBorder],
  ];
  // 網站的 a:hover 有好幾種藍（#23527c、#000099…），換算後會偏亮或偏紫；
  // 藍色系一律用跟一般連結相同的藍，其他顏色保持色相
  function hoverColor(c) {
    const [h, s] = toHsl(c);
    return h >= 190 && h <= 260 ? hsla(210, 0.78, 0.617, c[3]) : hsla(h, Math.min(s * 1.4, 0.9), 0.617, c[3]);
  }
  // 回傳 [屬性, 深色值, 是否 important] 清單
  function darkPairs(style, hover, sel = '') {
    const out = [];
    for (const [prop, fn] of MAPS) {
      const c = parseColor(style.getPropertyValue(prop));
      if (!c) continue;
      // 連結滑過（:hover）時跟 GitHub 一樣：顏色不變（網站原本會換深藍，換算後反而變亮），只靠底線
      const link = hover && prop === 'color' && toHsl(c)[1] > 0.3;
      const v = link ? hoverColor(c) : fn(c);
      if (!v) continue;
      if (link && /(^|[\s>+~,(])a[:.\[]/.test(sel)) out.push(['text-decoration', 'underline', false]);
      out.push([prop, v, !!style.getPropertyPriority(prop)]);
    }
    // 淺色漸層背景直接換成單色
    const bi = style.getPropertyValue('background-image');
    if (bi && bi.includes('gradient')) {
      const cols = (bi.match(/(rgba?\([^)]*\)|#[0-9a-f]{3,8}|\b[a-z]+\b(?=\s*[,)\s]))/gi) || []).map(parseColor).filter(Boolean);
      if (cols.length && cols.every(c => toHsl(c)[2] >= 0.55)) {
        out.push(['background-image', 'none', true], ['background-color', mapBg(cols[0]), true]);
      }
    }
    return out;
  }
  const darkDecl = (style, hover, sel) =>
    darkPairs(style, hover, sel).map(([p, v, imp]) => `${p}:${v}${imp ? '!important' : ''};`).join('');
  function splitSelectors(sel) {
    const out = []; let depth = 0, cur = '';
    for (const ch of sel) {
      if (ch === '(') depth++; else if (ch === ')') depth--;
      if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
    }
    out.push(cur);
    return out.map(s => s.trim()).filter(Boolean).map(s =>
      /^(html|:root)\b/.test(s) ? s.replace(/^(html|:root)/, D) : `${D} ${s}`).join(',');
  }
  function walkRules(rules) {
    let css = '';
    for (const r of rules) {
      if (r.selectorText && r.style) {
        const d = darkDecl(r.style, /:(hover|focus|active)/.test(r.selectorText), r.selectorText);
        if (d) css += `${splitSelectors(r.selectorText)}{${d}}\n`;
      } else if (r.media && r.cssRules) {
        const inner = walkRules(r.cssRules);
        if (inner) css += `@media ${r.media.mediaText}{${inner}}\n`;
      } else if (r.cssRules) {
        css += walkRules(r.cssRules);
      }
    }
    return css;
  }
  const darkDyn = document.createElement('style');
  darkDyn.id = 'fca-dark-dyn';
  const darkInline = document.createElement('style');
  darkInline.id = 'fca-dark-inline';
  // 行內 style 的顏色直接改在元素上（原本的值記在 data-fca-orig，切回日間時還原）。
  // 舊做法是每個元素產生一條 [data-fca-i="N"] 規則，長頁面會有上千條，比對樣式要好幾秒。
  const COLOR_PROPS = ['color', 'background-color', 'background-image', 'border-top-color',
    'border-right-color', 'border-bottom-color', 'border-left-color'];
  function darkInlineFor(root) {
    const els = root.nodeType === 1 && root.hasAttribute('style') ? [root] : [];
    if (root.querySelectorAll) els.push(...root.querySelectorAll('[style]:not([data-fca-orig])'));
    for (const el of els) {
      const st = el.style;
      if (el.hasAttribute('data-fca-orig') || !(st.color || st.backgroundColor || st.backgroundImage || st.borderColor
        || st.borderTopColor || st.borderBottomColor || st.borderLeftColor || st.borderRightColor)) continue;
      const pairs = darkPairs(st, false);
      if (!pairs.length) continue;
      const orig = {};
      for (const p of COLOR_PROPS) orig[p] = [st.getPropertyValue(p), st.getPropertyPriority(p)];
      el.setAttribute('data-fca-orig', JSON.stringify(orig));
      for (const [p, v] of pairs) st.setProperty(p, v, 'important');
    }
  }
  function undoInline() {
    document.querySelectorAll('[data-fca-orig]').forEach(el => {
      try {
        const orig = JSON.parse(el.getAttribute('data-fca-orig'));
        for (const p in orig) {
          if (orig[p][0]) el.style.setProperty(p, orig[p][0], orig[p][1]); else el.style.removeProperty(p);
        }
      } catch (e) { /* ignore */ }
      el.removeAttribute('data-fca-orig');
    });
  }
  // 換算好的深色 CSS 存起來（依網站 CSS 檔案清單當 key），下一頁直接套用，
  // 不用再等頁面載完、也不用重算。網站 CSS 改版時 key 會變，自動重算。
  const DARK_CSS_KEY = 'fca-dark-css-v1';
  let darkKey = '';
  try {
    const c = JSON.parse(localStorage.getItem(DARK_CSS_KEY) || 'null');
    if (c && c.css) { darkKey = c.key; darkDyn.textContent = c.css; }
  } catch (e) { /* ignore */ }
  function sheetKey() {
    const parts = [];
    for (const sh of document.styleSheets) {
      if (sh.ownerNode === darkBase || sh.ownerNode === darkDyn || sh.ownerNode === darkInline) continue;
      try { parts.push((sh.href || 'inline') + '#' + sh.cssRules.length); } catch (e) { /* 跨網域 */ }
    }
    return 'map5|' + parts.join('|');
  }
  function buildDark() {
    const key = sheetKey();
    if (key !== darkKey) {
      let css = '';
      for (const sh of document.styleSheets) {
        if (sh.ownerNode === darkBase || sh.ownerNode === darkDyn || sh.ownerNode === darkInline) continue;
        let rules;
        try { rules = sh.cssRules; } catch (e) { continue; } // 跨網域的 CSS 讀不到就跳過
        css += walkRules(rules);
      }
      darkKey = key;
      darkDyn.textContent = css;
      try { localStorage.setItem(DARK_CSS_KEY, JSON.stringify({ key, css })); } catch (e) { /* ignore */ }
    }
    if (document.head && darkDyn.parentNode !== document.head) document.head.append(darkDyn, darkInline);
  }
  let darkReady = false, darkObserver = null;
  function ensureDark() {
    if (darkReady || !document.body) return;
    darkReady = true;
    buildDark();
    darkInlineFor(document.body);
    // 之後才載入的 CSS、動態加進來的內容也要換色
    window.addEventListener('load', buildDark);
    darkObserver = new MutationObserver(muts => {
      if (!document.documentElement.hasAttribute('data-fca-dark')) return;
      for (const m of muts) m.addedNodes.forEach(n => { if (n.nodeType === 1) darkInlineFor(n); });
    });
    darkObserver.observe(document.body, { childList: true, subtree: true });
    document.documentElement.setAttribute('data-fca-ready', '');
  }
  function darkPref() {
    try { const v = localStorage.getItem(DARK_KEY); if (v !== null) return v === '1'; } catch (e) { /* ignore */ }
    return matchMedia('(prefers-color-scheme: dark)').matches;
  }
  const darkHooks = [];
  function setDark(on, save) {
    document.documentElement.toggleAttribute('data-fca-dark', on);
    if (on) { if (darkReady) darkInlineFor(document.body); else ensureDark(); } else if (darkReady) undoInline();
    if (save) { try { localStorage.setItem(DARK_KEY, on ? '1' : '0'); } catch (e) { /* ignore */ } }
    darkHooks.forEach(f => f(on));
  }
  if (darkDyn.textContent) {
    (document.head || document.documentElement).append(darkDyn, darkInline);
    document.documentElement.setAttribute('data-fca-ready', ''); // 有快取就不用先藏起來等
  }
  setDark(darkPref(), false);
  // 萬一出錯也不要讓頁面一直隱藏
  setTimeout(() => document.documentElement.setAttribute('data-fca-ready', ''), 2500);

  // 其他分頁、或網站彈窗裡的內嵌頁面切換日夜時，這裡也跟著換
  window.addEventListener('storage', e => { if (e.key === DARK_KEY) setDark(e.newValue === '1', false); });

  // 網站的文字編輯器（繳交作業、討論、自我介紹…）的輸入區是用 document.write 產生的 iframe，
  // 插件跑不進去，只能從外面把夜間配色塞進它的 document
  const RTE_CSS = 'html,body{background:#0d1117!important;color:#d1d7e0!important;caret-color:#f0f6fc}' +
    'a{color:#4493f8!important}table,td,th{border-color:#3d444d!important}::selection{background:#1f6feb66}';
  function darkRte() {
    const on = document.documentElement.hasAttribute('data-fca-dark');
    document.querySelectorAll('iframe.rte-editable').forEach(f => {
      let d = null;
      try { d = f.contentDocument; } catch (e) { /* 跨網域就算了 */ }
      if (!d || !d.documentElement) return;
      const st = d.getElementById('fca-rte-dark');
      if (on && !st) {
        const s = d.createElement('style');
        s.id = 'fca-rte-dark';
        s.textContent = RTE_CSS;
        (d.head || d.documentElement).appendChild(s);
      } else if (!on && st) st.remove();
    });
  }
  darkHooks.push(darkRte);
  // 編輯器會晚一點才建立，切換原始碼模式時也會重寫 iframe，所以定時檢查（只是查一下 DOM，很輕）
  setInterval(darkRte, 700);

  function main() {
    if (document.documentElement.hasAttribute('data-fca-dark')) ensureDark();
    // 網站的彈窗（例如公告）是用 iframe 載入另一個頁面：裡面只要夜間模式，不要作業按鈕和面板
    let framed = true;
    try { framed = window.top !== window.self; } catch (e) { /* 跨網域的上層視窗 */ }
    if (framed) return;
    const REPO = 'https://github.com/Creeperlol/STUST-Flipclass-Assistant';
    let VERSION = '2.5.9';
    try { VERSION = GM_info.script.version; } catch (e) {
      try { VERSION = chrome.runtime.getManifest().version; } catch (e2) { /* bookmarklet */ }
    }

    const CACHE_KEY = 'fca-cache-v2'; // v2：多了開始時間（start）
    try { localStorage.removeItem('fca-cache-v1'); } catch (e) { /* ignore */ }
    const CACHE_MS = 30 * 60 * 1000; // 30 分鐘內換頁不重抓（按重新整理隨時可更新）

    // ---------- 資料 ----------
    async function fetchDoc(path) {
      const r = await fetch(path, { credentials: 'include' });
      const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
      return { doc, url: r.url };
    }

    function isLoginPage(url, doc) {
      return url.includes('/index/login') || !!doc.getElementById('login_form');
    }

    async function getCourses() {
      // 人就在首頁的話直接讀目前頁面，少抓一次
      const { doc, url } = location.pathname === '/dashboard'
        ? { doc: document, url: location.href } : await fetchDoc('/dashboard');
      if (isLoginPage(url, doc)) return null;
      const map = new Map();
      doc.querySelectorAll('a[href]').forEach(a => {
        const m = a.getAttribute('href').match(/^\/course\/(\d+)$/);
        const name = a.textContent.trim();
        if (m && name && !map.has(m[1])) map.set(m[1], name);
      });
      return [...map].map(([id, name]) => ({ id, name }));
    }

    // 列表只給 "MM-DD HH:MM"（跨年的才有年份、沒時間），依目前學期推回年份
    function inferDate(text, now) {
      const m = text.trim().match(/^(?:(\d{4})-)?(\d{1,2})-(\d{1,2})(?:\s+(\d{1,2}):(\d{2}))?/);
      if (!m) return null;
      const mon = +m[2], day = +m[3];
      const hh = m[4] ? +m[4] : 23, mi = m[5] ? +m[5] : 59;
      let y;
      if (m[1]) y = +m[1];
      else if (now.getMonth() + 1 >= 8 || now.getMonth() + 1 === 1) {
        const start = now.getMonth() + 1 >= 8 ? now.getFullYear() : now.getFullYear() - 1;
        y = mon >= 7 ? start : start + 1;
      } else y = now.getFullYear();
      return new Date(y, mon - 1, day, hh, mi);
    }

    async function getHomework(course, now) {
      const { doc } = await fetchDoc('/course/homeworkList/' + course.id);
      const table = doc.querySelector('table');
      if (!table) return [];
      // 用欄位的 CSS class 找欄位，網站切換成任何語言都一樣：
      // 期限 = 最後一個 col-date、繳交 = col-char2、成績 = 繳交的下一欄
      const out = [];
      table.querySelectorAll('tbody tr').forEach(tr => {
        const a = tr.querySelector('a[href^="/course/homework/"]');
        if (!a) return;
        const dates = tr.querySelectorAll('td.col-date');
        const termTd = dates[dates.length - 1];
        const submitTd = tr.querySelector('td.col-char2');
        const scoreTd = submitTd && submitTd.nextElementSibling;
        const termText = termTd ? termTd.textContent.trim() : '';
        const d = inferDate(termText, now);
        const sd = dates.length > 1 ? inferDate(dates[0].textContent, now) : null; // 有兩個日期欄時，第一個是開始時間
        out.push({
          course: course.name,
          title: a.getAttribute('title') || a.textContent.trim(),
          href: a.getAttribute('href'),
          deadline: d ? d.getTime() : null,
          start: sd ? sd.getTime() : null,
          termText,
          submitted: !!(submitTd && submitTd.querySelector('.fa-check')),
          score: scoreTd ? scoreTd.textContent.trim() : '',
        });
      });
      return out;
    }

    async function mapLimit(arr, n, fn) {
      const out = new Array(arr.length);
      let i = 0;
      await Promise.all(Array.from({ length: Math.min(n, arr.length) }, async () => {
        while (i < arr.length) { const k = i++; out[k] = await fn(arr[k]); }
      }));
      return out;
    }
    // 等頁面自己載完、瀏覽器空閒時才做背景工作
    function whenIdle(fn) {
      const go = () => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 800));
      if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
    }

    async function loadAll(force) {
      if (!force) {
        try {
          const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
          if (c && Date.now() - c.time < CACHE_MS) return c;
        } catch (e) { /* ignore */ }
      }
      const courses = await getCourses();
      if (!courses) return null; // 沒登入
      const now = new Date();
      // 一次最多同時抓 3 門課，不要把網站自己載入頁面需要的連線佔滿
      const lists = await mapLimit(courses, 3, c => getHomework(c, now).catch(() => []));
      const data = { time: Date.now(), items: lists.flat() };
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
      return data;
    }

    function statusOf(h, now) {
      if (h.submitted) return 'done';
      if (h.deadline && h.deadline < now) return 'missed';
      return 'todo';
    }


    // ---------- 語言：跟著 FlipClass 右上角選的語言（English / 繁體 / 简体） ----------
    const I18N = {
      en: {
        fab: 'Assignments', showAll: 'Show all assignments', title: 'Assignments', refresh: 'Refresh', close: 'Close', dark: 'Dark mode', light: 'Light mode', noLate: 'No late submission', ignore: 'Ignore', unignore: 'Unignore', ignored: n => `${n} ignored · Show`, hideIgnored: 'Hide ignored', ignoredN: n => `${n} ignored`, dueSoon: n => `${n} due within 24 hours`, ics: 'Export to calendar (.ics)', allCourses: 'All courses', sortDue: 'Sort: deadline', sortCourse: 'Sort: course', ttNote: 'Filled in from course syllabi (only shown in this browser)', ttReload: 'Reload', ttLoading: 'Loading class times…', ttFail: 'Could not load class times', nowClass: 'In class', nextClass: 'Up next', capStart: 'Starts in', capEnd: 'Ends in', dur: n => n < 60 ? `${n} min` : `${Math.floor(n / 60)}h${n % 60 ? ` ${n % 60}m` : ''}`, minsLeft: d => `${d} left`, notOpen: 'Not open yet', opensIn: (d, h, m) => `Opens in ${d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m`}`, minsLater: d => `in ${d}`, avatar: 'Change photo', avatarReset: 'Reset photo', crop: 'Adjust photo', cropHint: 'Drag to move · scroll or slide to zoom', save: 'Save', cancel: 'Cancel', zoom: 'Zoom',
        todo: 'To do', missed: 'Overdue', done: 'Submitted', all: 'All',
        updated: (t, n) => `Updated ${t} · ${n} total`,
        left: (d, h) => d > 0 ? `${d}d ${h}h left` : `${h}h left`,
        search: 'Search assignments or courses', loading: 'Loading…', empty: ['Nothing here 🎉', 'Nothing here, oh yeaaa 🎉', 'Nothing here, shhhh 🎉', 'Nothing here, congratulations 🎉', 'Nothing here, 100% 🎉', 'Nothing here, yea, uh, done 🎉', 'Nothing here, or go ask the teacher for more homework 🎉', 'Nothing here, go out touch some grass 😭', 'Nothing here, free time now woah 🎉', 'Nothing here, homework? Never heard of it 🎉', 'Nothing here, purge complete 🎉', 'Nothing here, go to sleep 🎉', 'Ciallo ～(∠・ω< )⌒★'],
        noMatch: 'No matching assignments', error: 'Failed to load. Tap refresh to try again.',
      },
      'zh-TW': {
        fab: '作業', showAll: '所有作業', title: '作業總覽', refresh: '重新整理', close: '關閉', dark: '夜間模式', light: '日間模式', noLate: '不可遲交', ignore: '忽略', unignore: '取消忽略', ignored: n => `已忽略 ${n} 份 · 顯示`, hideIgnored: '隱藏已忽略的作業', ignoredN: n => `已忽略 ${n} 份`, dueSoon: n => `${n} 份 24 小時內到期`, ics: '匯出到行事曆（.ics）', allCourses: '全部課程', sortDue: '依截止日', sortCourse: '依課程', ttNote: '已從課程大綱自動填入（只顯示在這個瀏覽器）', ttReload: '重新抓取', ttLoading: '正在讀取上課時間…', ttFail: '讀取上課時間失敗', nowClass: '上課中', nextClass: '下一堂', capStart: '距離上課', capEnd: '距離下課', dur: n => n < 60 ? `${n} m` : `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} m` : ''}`, minsLeft: d => d, minsLater: d => d, notOpen: '尚未開放', opensIn: (d, h, m) => `${d > 0 ? `${d} 天 ${h} 小時` : h > 0 ? `${h} 小時 ${m} 分` : `${m} 分鐘`}後開放`, avatar: '更換頭像', avatarReset: '還原頭像', crop: '調整頭像', cropHint: '拖曳移動位置・滾輪或拉桿縮放', save: '儲存', cancel: '取消', zoom: '縮放',
        todo: '進行中', missed: '已過期', done: '已繳交', all: '全部',
        updated: (t, n) => `更新於 ${t}・共 ${n} 份`,
        left: (d, h) => d > 0 ? `剩 ${d} 天 ${h} 小時` : `剩 ${h} 小時`,
        search: '搜尋作業或課程', loading: '載入中…', empty: ['已全部完成 🎉', '已全部完成，oh yeaaa 🎉', '已全部完成，shhhh 🎉', '已全部完成，恭喜 🎉', '已全部完成，100% 🎉', '已全部完成，對，呃，完成了 🎉', '已全部完成，不然你去跟老師多要點作業 🎉', '已全部完成，去外面觸碰一些草 😭', '已全部完成，你自由了（大概）🎉', '已全部完成，我…我才不知道什麼作業呢 🎉', '已全部完成，肅清完畢 🎉', '已全部完成，去睡覺吧 🎉', 'Ciallo ～(∠・ω< )⌒★'],
        noMatch: '找不到符合的作業', error: '讀取失敗，請按重新整理再試一次',
      },
      'zh-CN': {
        fab: '作业', showAll: '所有作业', title: '作业总览', refresh: '刷新', close: '关闭', dark: '夜间模式', light: '日间模式', noLate: '不可迟交', ignore: '忽略', unignore: '取消忽略', ignored: n => `已忽略 ${n} 份 · 显示`, hideIgnored: '隐藏已忽略的作业', ignoredN: n => `已忽略 ${n} 份`, dueSoon: n => `${n} 份 24 小时内到期`, ics: '导出到日历（.ics）', allCourses: '全部课程', sortDue: '按截止日', sortCourse: '按课程', ttNote: '已从课程大纲自动填入（只显示在这个浏览器）', ttReload: '重新获取', ttLoading: '正在读取上课时间…', ttFail: '读取上课时间失败', nowClass: '上课中', nextClass: '下一堂', capStart: '距离上课', capEnd: '距离下课', dur: n => n < 60 ? `${n} m` : `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} m` : ''}`, minsLeft: d => d, minsLater: d => d, notOpen: '尚未开放', opensIn: (d, h, m) => `${d > 0 ? `${d} 天 ${h} 小时` : h > 0 ? `${h} 小时 ${m} 分` : `${m} 分钟`}后开放`, avatar: '更换头像', avatarReset: '还原头像', crop: '调整头像', cropHint: '拖动移动位置・滚轮或拉杆缩放', save: '保存', cancel: '取消', zoom: '缩放',
        todo: '进行中', missed: '已过期', done: '已缴交', all: '全部',
        updated: (t, n) => `更新于 ${t}・共 ${n} 份`,
        left: (d, h) => d > 0 ? `剩 ${d} 天 ${h} 小时` : `剩 ${h} 小时`,
        search: '搜索作业或课程', loading: '加载中…', empty: ['已全部完成 🎉', '已全部完成，oh yeaaa 🎉', '已全部完成，shhhh 🎉', '已全部完成，恭喜 🎉', '已全部完成，100% 🎉', '已全部完成，对，呃，完成了 🎉', '已全部完成，不然你去跟老师多要点作业 🎉', '已全部完成，去外面触碰一些草 😭', '已全部完成，你自由了（大概）🎉', '已全部完成，我…我才不知道什么作业呢 🎉', '已全部完成，肃清完毕 🎉', '已全部完成，去睡觉吧 🎉', 'Ciallo ～(∠・ω< )⌒★'],
        noMatch: '找不到符合的作业', error: '读取失败，请按刷新再试一次',
      },
    };
    // 空清單的台詞：每次打開面板、切換篩選都隨機換一句，不跟上一句重複（三種語言同一個位置，切語言意思不變）
    let emptyPick = Math.random();
    const nextEmpty = () => {
      const n = I18N.en.empty.length, old = Math.floor(emptyPick * n);
      emptyPick = ((old + 1 + Math.floor(Math.random() * (n - 1))) % n + 0.5) / n;
    };
    // 狀態標籤（卡片上的小標）比篩選卡片多帶「未繳」
    const TAG = {
      en: { todo: 'Not submitted', missed: 'Overdue', done: 'Submitted', wait: 'Not submitted' },
      'zh-TW': { todo: '未繳・進行中', missed: '未繳・已過期', done: '已繳交', wait: '未繳' },
      'zh-CN': { todo: '未缴・进行中', missed: '未缴・已过期', done: '已缴交', wait: '未缴' },
    };
    function detectLang() {
      const l = (document.documentElement.lang || '').toLowerCase();
      if (l.startsWith('en')) return 'en';
      if (/zh[-_](cn|sg|hans)/.test(l)) return 'zh-CN';
      if (l.startsWith('zh')) return 'zh-TW';
      // 沒有 lang 屬性時，看右上角語言選單目前顯示的文字
      const cur = document.querySelector('.fa-globe');
      const txt = cur ? cur.parentElement.textContent.trim() : '';
      if (txt.includes('简体')) return 'zh-CN';
      if (txt.includes('繁體')) return 'zh-TW';
      return txt.includes('English') ? 'en' : 'zh-TW';
    }
    const LANG = detectLang();
    const T = I18N[LANG], TG = TAG[LANG];

    const ORDER = { todo: 0, missed: 1, done: 2 };

    const ICON = {
      refresh: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>',
      moon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
      sun: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
      close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
      search: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
      cal: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
      ics: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5 12 18l2.5-2.5"/></svg>',
      book: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5V21h16"/></svg>',
    };

    // ---------- 介面（Shadow DOM，不受網站 CSS 影響） ----------
    const host = document.createElement('div');
    host.id = 'fca-host';
    document.body.appendChild(host);
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `
  <style>
  :host{all:initial;--top:0px;--ease:cubic-bezier(.22,1,.36,1);
    --bg:#141518;--panel:#1c1d21;--panel2:#24262b;--line:#2f3137;--line2:#43464d;
    --ink:#ececec;--sub:#8c8f96;--dim:#5d6067;--acc:#ffd23c;
    --todo:#ffd23c;--missed:#ff5a4e;--done:#35c9c1;--all:#ececec}
  *{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI","Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif}
  button{font:inherit;color:inherit}
  .num,.stat .n,.left,.idx,.code,.meta{font-family:Bahnschrift,"DIN Alternate","Roboto Condensed","Arial Narrow",system-ui,sans-serif;font-variant-numeric:tabular-nums}

  /* 浮動按鈕（只在沒有網站導覽列時出現） */
  .fab{position:fixed;right:16px;bottom:16px;z-index:2147483644;border:0;border-radius:0;
    background:var(--bg);color:var(--ink);padding:12px 18px 12px 16px;font-size:15px;font-weight:700;
    border-left:4px solid var(--acc);cursor:pointer;display:flex;gap:8px;align-items:center;transition:background .15s}
  .fab:hover{background:#26282d}
  .fab .b{color:var(--acc)}
  .fab .b.ok{color:var(--done)}
@media (min-width:992px){.fab.nd{display:none}}
  @media (max-width:991px){.fab.nm{display:none}}

  /* 背景遮罩 */
  .mask{position:fixed;left:0;right:0;bottom:0;top:var(--top);z-index:2147483645;
    background:rgba(8,9,11,.55);opacity:0;pointer-events:none;transition:opacity .35s var(--ease)}
  :host(.open) .mask{opacity:1;pointer-events:auto}

  /* 右側抽屜 */
  .drawer{position:fixed;right:0;bottom:0;top:var(--top);z-index:2147483646;width:min(640px,100vw);
    background:var(--bg);color:var(--ink);display:flex;flex-direction:column;
    transform:translateX(104%);visibility:hidden;
    transition:transform .42s var(--ease),visibility 0s linear .42s}
  :host(.open) .drawer{transform:none;visibility:visible;transition:transform .42s var(--ease),visibility 0s}
  .drawer::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--acc)}

  /* 標題 */
  .hd{padding:20px 22px 0;flex:none;position:relative}
  .hd-row{display:flex;align-items:flex-start;gap:6px}
  .ttl{flex:1;min-width:0}
  .code{font-size:11px;letter-spacing:3px;color:var(--acc);font-weight:600}
  .code .ver{color:inherit;text-decoration:none}
  .code .ver:hover{text-decoration:underline}
  .hd h2{margin:2px 0 0;font-size:26px;font-weight:800;letter-spacing:1px;line-height:1.15}
  .icon-btn{border:1px solid var(--line2);background:transparent;color:var(--ink);width:36px;height:36px;border-radius:0;
    display:grid;place-items:center;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
  .icon-btn:hover{background:var(--acc);border-color:var(--acc);color:#111}
  .icon-btn.spin svg{animation:spin .9s linear infinite}
  @keyframes spin{to{transform:rotate(360deg)}}
  .meta{font-size:12px;color:var(--sub);margin-top:10px;min-height:16px;letter-spacing:.5px;
    display:flex;align-items:center;gap:10px}
  .meta::after{content:"";flex:1;height:6px;
    background:repeating-linear-gradient(-45deg,var(--line2) 0 2px,transparent 2px 6px)}

  /* 統計 */
  .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin:16px 22px 0;flex:none;
    border:1px solid var(--line)}
  .stat{border:0;border-right:1px solid var(--line);background:transparent;border-radius:0;padding:12px 14px 12px;
    text-align:left;cursor:pointer;position:relative;transition:background .15s}
  .stat:last-child{border-right:0}
  .stat::after{content:"";position:absolute;left:0;right:0;bottom:0;height:3px;background:var(--c);
    transform:scaleX(0);transform-origin:left;transition:transform .25s var(--ease)}
  .stat:hover{background:var(--panel)}
  .stat.on{background:var(--panel2)}
  .stat.on::after{transform:none}
  .stat.todo{--c:var(--todo)}.stat.missed{--c:var(--missed)}.stat.done{--c:var(--done)}.stat.all{--c:var(--all)}
  .stat .n{font-size:30px;font-weight:600;line-height:1;color:var(--c)}
  .stat .n .plus{display:inline-block;margin-left:5px;font-size:13px;font-weight:600;letter-spacing:.5px;color:var(--dim);vertical-align:2px;
    transition:transform .4s var(--ease),opacity .3s,filter .3s}
  /* 滑到 All 上：+N 往左縮進數字裡，數字跳成含忽略的總數 */
  .stat .n .num{display:inline-block;font-variant-numeric:tabular-nums;transform-origin:left bottom;transition:transform .4s var(--ease)}
  .stat.merge .plus{transform:translateX(-20px) scale(.4);opacity:0;filter:blur(2px)}
  .stat.merge .num{transform:scale(1.06)}
  .stat .l{font-size:12px;color:var(--sub);margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

  /* 搜尋 */
  .search{margin:14px 22px 4px;position:relative;flex:none;display:block}
  .search svg{position:absolute;left:0;top:50%;transform:translateY(-50%);color:var(--dim)}
  .search input{width:100%;border:0;border-bottom:1px solid var(--line2);background:transparent;border-radius:0;
    padding:10px 4px 10px 26px;font-size:14px;color:var(--ink);outline:none;transition:border-color .15s}
  .search input::placeholder{color:var(--dim)}
  .search input:focus{border-bottom-color:var(--acc)}
  .tools{display:flex;gap:8px;margin:8px 22px 2px;flex:none}
  .tools select{flex:1;min-width:0;background:var(--panel);color:var(--ink);border:1px solid var(--line2);border-radius:0;
    padding:6px 8px;font:inherit;font-size:13px;outline:none;cursor:pointer}
  .tools select.sort{flex:none;width:auto}
  .tools select:focus{border-color:var(--acc)}
  .stat .u{position:absolute;right:8px;top:8px;background:var(--missed);color:#fff;font-size:11px;font-weight:700;
    padding:0 6px;line-height:17px}

  /* 清單 */
  .list{flex:1;overflow:auto;padding:8px 22px 28px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;
    scrollbar-width:thin;scrollbar-color:var(--line2) transparent}
  .item{position:relative;display:block;text-decoration:none;color:inherit;background:var(--panel);border-radius:0;
    padding:12px 14px 12px 18px;margin-top:8px;border:1px solid transparent;
    clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,0 100%);
    transition:background .15s,border-color .15s;animation:rise .3s ease both}
  .item::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--c)}
  .item.todo{--c:var(--todo)}.item.missed{--c:var(--missed)}.item.done{--c:var(--done)}
  .item.urgent{--c:var(--missed);border-color:rgba(255,90,78,.35)}
  .item.urgent::before{animation:pulse 1.4s ease-in-out infinite}
  @keyframes pulse{50%{opacity:.35}}
  .item:hover{background:var(--panel2)}
  .item.still{animation:none}
  @keyframes rise{from{opacity:0}to{opacity:1}}
  .top-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .idx{font-size:12px;color:var(--dim);letter-spacing:1px}
  .tag{font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:0;white-space:nowrap;background:var(--c);color:#111}
  .item.done .tag{background:transparent;color:var(--c);box-shadow:inset 0 0 0 1px var(--c)}
  .tag.nolate{background:transparent;color:var(--missed);box-shadow:inset 0 0 0 1px var(--missed)}
  .tag.wait{background:transparent;color:var(--sub);box-shadow:inset 0 0 0 1px var(--sub)}
  /* 忽略：卡片右邊的一條，滑過展開，點下去掃過整張卡再收起 */
  .item.can-ign{padding-right:30px}
  .ign{position:absolute;top:0;right:0;bottom:0;width:5px;display:flex;align-items:center;justify-content:center;overflow:hidden;
    writing-mode:vertical-rl;white-space:nowrap;font-size:12px;font-weight:700;letter-spacing:2px;cursor:pointer;
    background:var(--line2);color:transparent;--ig:var(--sub);
    transition:width .3s var(--ease),background .2s,color .2s}
  .item.ignored .ign{--ig:var(--done)}
  .item:hover .ign,.ign:focus-visible{width:20px;color:var(--sub)}
  .ign:hover,.ign:focus-visible{width:44px!important;background:var(--ig);color:var(--panel)!important}
  .ign:active{filter:brightness(.85)}
  .ign:focus-visible{outline:none}
  .item.leaving .ign{width:100%!important;background:var(--ig);color:var(--panel)!important;letter-spacing:6px;
    transition:width .32s var(--ease),letter-spacing .32s var(--ease)}
  .item.ignored{opacity:.55}
  .item.ignored:hover{opacity:.85}
  .ign-toggle{display:block;width:100%;margin:10px 0 4px;padding:10px;border:1px dashed var(--line2);background:transparent;
    color:var(--sub);font:inherit;font-size:13px;cursor:pointer;transition:color .15s,border-color .15s}
  .ign-toggle:hover{color:var(--ink);border-color:var(--sub)}
  .when{margin-left:auto;display:flex;flex-direction:column;align-items:flex-end;gap:1px}
  .opens{font-size:12px;font-weight:600;white-space:nowrap;color:var(--dim);letter-spacing:.5px}
  .left{margin-left:auto;font-size:13px;font-weight:600;white-space:nowrap;color:var(--sub);letter-spacing:.5px}
  .left.soon{color:var(--todo)}
  .left.urgent{color:var(--missed)}
  .score{margin-left:auto;font-size:12.5px;color:var(--sub)}
  .title{font-size:15px;font-weight:600;line-height:1.45;margin-top:8px;color:var(--ink)}
  .item.done .title{color:var(--sub);font-weight:500}
  .sub{display:flex;gap:16px;flex-wrap:wrap;margin-top:6px;font-size:12.5px;color:var(--sub)}
  .sub span{display:inline-flex;align-items:center;gap:5px;min-width:0}
  .msg{padding:48px 14px;text-align:center;color:var(--sub);font-size:14px;animation:rise .4s var(--ease) both}
  .skel{height:86px;margin-top:8px;background:linear-gradient(90deg,var(--panel) 25%,var(--panel2) 50%,var(--panel) 75%);
    background-size:200% 100%;animation:shimmer 1.2s linear infinite}
  @keyframes shimmer{to{background-position:-200% 0}}

  @media (max-width:600px){
    .hd{padding:16px 16px 0}.stats{margin:12px 16px 0}.search{margin:10px 16px 4px}.list{padding:4px 16px 20px}
    .tools{margin:8px 16px 2px}
    .hd h2{font-size:22px}.stat{padding:10px 9px}.stat .n{font-size:24px}.stat .l{font-size:11px}
    .fab{right:12px;bottom:12px}
  }
  /* 頭像裁切 */
  .crop{position:fixed;inset:0;z-index:2147483647;background:rgba(8,9,11,.6);display:none;place-items:center;padding:16px}
  .crop.on{display:grid;animation:rise .2s ease both}
  .crop-card{background:var(--bg);color:var(--ink);width:min(340px,100%);padding:18px 20px 16px;position:relative}
  .crop-card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--acc)}
  .crop-card h3{margin:2px 0 4px;font-size:18px;font-weight:800;letter-spacing:.5px}
  .crop-hint{font-size:12px;color:var(--sub);margin-bottom:12px}
  .stage{position:relative;width:100%;aspect-ratio:1;overflow:hidden;background:#0b0c0e;cursor:grab;touch-action:none;user-select:none}
  .stage.drag{cursor:grabbing}
  .stage img{position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;pointer-events:none;-webkit-user-drag:none}
  .ring{position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 999px rgba(8,9,11,.6);outline:1px solid rgba(255,255,255,.6);pointer-events:none}
  .zoom-row{display:flex;align-items:center;gap:10px;margin-top:14px;font-size:12px;color:var(--sub)}
  .zoom-row input{flex:1;accent-color:var(--acc)}
  .crop-btns{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}
  .btn{border:1px solid var(--line2);background:transparent;color:var(--ink);padding:8px 16px;font-size:14px;font-weight:600;cursor:pointer;border-radius:0;
    transition:background .15s,border-color .15s,color .15s}
  .btn:hover{border-color:var(--ink)}
  .btn.primary{background:var(--acc);border-color:var(--acc);color:#111}
  .btn.primary:hover{background:#ffdd66}

  @media (prefers-reduced-motion:reduce){
    *,.drawer,:host(.open) .drawer{animation:none!important;transition:none!important}
  }
  </style>
  <div class="mask"></div>
  <button class="fab" title="${T.title}">${T.fab} <span class="b">…</span></button>
  <aside class="drawer" role="dialog" aria-modal="true" aria-label="${T.title}">
    <div class="hd">
      <div class="hd-row"><div class="ttl"><div class="code">ASSIGNMENT / STUST FLIPCLASS · <a class="ver" href="${REPO}" target="_blank" rel="noopener" title="GitHub">V${VERSION}</a></div><h2>${T.title}</h2></div>
        <button class="icon-btn ics" title="${T.ics}" aria-label="${T.ics}">${ICON.ics}</button>
        <button class="icon-btn theme"></button>
        <button class="icon-btn refresh" title="${T.refresh}" aria-label="${T.refresh}">${ICON.refresh}</button>
        <button class="icon-btn close" title="${T.close}" aria-label="${T.close}">${ICON.close}</button></div>
      <div class="meta"></div>
    </div>
    <div class="stats"></div>
    <label class="search">${ICON.search}<input type="search" placeholder="${T.search}" aria-label="${T.search}"></label>
    <div class="tools"><select class="course" aria-label="${T.allCourses}"></select>
      <select class="sort" aria-label="${T.sortDue}"><option value="due">${T.sortDue}</option><option value="course">${T.sortCourse}</option></select></div>
    <div class="list"></div>
  </aside>
  <div class="crop" role="dialog" aria-modal="true" aria-label="${T.crop}">
    <div class="crop-card">
      <h3>${T.crop}</h3>
      <div class="crop-hint">${T.cropHint}</div>
      <div class="stage"><img alt=""><div class="ring"></div></div>
      <label class="zoom-row">${T.zoom}<input type="range" min="1" max="4" step="0.01" value="1"></label>
      <div class="crop-btns"><button class="btn crop-cancel">${T.cancel}</button><button class="btn primary crop-save">${T.save}</button></div>
    </div>
  </div>`;

    const $ = s => root.querySelector(s);
    let data = null, filter = 'todo', query = '';
    let fitNav = () => {};
    const IGN_KEY = 'fca-ignore-v1';
    let ignored = {};
    try { ignored = JSON.parse(localStorage.getItem(IGN_KEY) || '{}') || {}; } catch (e) { /* ignore */ }
    const saveIgnored = () => { try { localStorage.setItem(IGN_KEY, JSON.stringify(ignored)); } catch (e) { /* ignore */ } };
    let showIgn = false;
    const UI_KEY = 'fca-ui-v1';
    let ui = { course: '', sort: 'due' };
    try { ui = { ...ui, ...JSON.parse(localStorage.getItem(UI_KEY) || '{}') }; } catch (e) { /* ignore */ }
    const saveUI = () => { try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch (e) { /* ignore */ } };
    const DAY_MS = 24 * 3600 * 1000;

    function fmt(ts) {
      const d = new Date(ts), p = n => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
    }
    function leftInfo(ts, now) {
      const ms = ts - now, h = Math.floor(ms / 3600000), d = Math.floor(h / 24);
      return { text: T.left(d, h % 24), cls: h < 24 ? 'urgent' : h < 72 ? 'soon' : '' };
    }
    function opensInfo(ts, now) {
      const m = Math.max(1, Math.ceil((ts - now) / 60000)), h = Math.floor(m / 60);
      return T.opensIn(Math.floor(h / 24), h % 24, m % 60);
    }
    function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
    function skeleton() { lastList = ''; $('.list').innerHTML = '<div class="skel"></div>'.repeat(5); }

    // 已經在畫面上的卡片重畫時不再播進場動畫（背景刷新才不會整片閃一下），只有新出現的才淡入
    let seen = new Set(), seenView = null, lastList = '', hotStat = '';
    function render() {
      const now = Date.now();
      if (!data) return;
      const all = data.items.map(h => ({ ...h, st: statusOf(h, now) }));
      let unIgn = false;
      all.forEach(h => {
        h.wait = h.st === 'todo' && h.start > now; // 還沒開放繳交：算在進行中，可以暫時忽略
        h.urgent = h.st === 'todo' && !h.wait && h.deadline && h.deadline - now < DAY_MS;
        h.ign = !!ignored[hwId(h)];
        // 暫時忽略的作業一開放繳交就自動取消忽略
        if (h.ign && h.st === 'todo' && !h.wait) { delete ignored[hwId(h)]; h.ign = false; unIgn = true; }
      });
      if (unIgn) { saveIgnored(); touchSync('ignore'); }
      // 忽略的作業不算數、不列出（已過期且不可遲交、或還沒開放的才能忽略）
      const items = all.filter(h => !h.ign);
      const ignList = all.filter(h => h.ign);
      if (!ignList.length) showIgn = false;
      const n = { todo: 0, missed: 0, done: 0, all: items.length };
      items.forEach(h => n[h.st]++);
      const nUrgent = items.filter(h => h.urgent).length;

      const badge = $('.fab .b');
      badge.textContent = n.todo;
      badge.classList.toggle('ok', n.todo === 0);
      document.querySelectorAll('.fca-nav-badge').forEach(b => {
        b.innerHTML = `(${n.todo})` + (nUrgent ? `<span class="fca-nav-urgent" title="${esc(T.dueSoon(nUrgent))}">${nUrgent}</span>` : '');
      });
      fitNav();
      updateHomeworkPage(all, now);

      $('.meta').textContent = T.updated(fmt(data.time), items.length);
      // 被忽略的作業顯示成數字後面的 +N：進行中（還沒開放的）掛在進行中，其他的掛在全部
      const nIgTodo = ignList.filter(h => h.st === 'todo').length;
      const ign = { todo: nIgTodo, all: ignList.length - nIgTodo };
      $('.stats').innerHTML = ['todo', 'missed', 'done', 'all'].map(k =>
        `<button class="stat ${k}${k === filter ? ' on' : ''}" data-f="${k}" aria-pressed="${k === filter}">
           ${k === 'todo' && nUrgent ? `<span class="u" title="${esc(T.dueSoon(nUrgent))}">${nUrgent}</span>` : ''}
           <div class="n">${ign[k] ? `<span class="num" data-a="${n[k]}" data-b="${n[k] + ign[k]}">${n[k]}</span><span class="plus" title="${esc(T.ignoredN(ign[k]))}">+${ign[k]}</span>` : n[k]}</div><div class="l">${T[k]}</div></button>`).join('');
      if (hotStat) mergeStat(hotStat, true, true); // 背景刷新時滑鼠還停在卡片上，就直接維持合併狀態

      // 課程下拉選單：只列有作業的課
      const courses = [...new Set(items.map(h => h.course))].sort((a, b) => a.localeCompare(b, 'zh-Hant'));
      if (ui.course && !courses.includes(ui.course)) ui.course = '';
      $('.tools .course').innerHTML = `<option value="">${T.allCourses}</option>` +
        courses.map(c => `<option value="${esc(c)}"${c === ui.course ? ' selected' : ''}>${esc(c)}</option>`).join('');
      $('.tools .sort').value = ui.sort;

      const q = query.trim().toLowerCase();
      const shown = (showIgn ? ignList : items)
        .filter(h => showIgn || filter === 'all' || h.st === filter)
        .filter(h => !ui.course || h.course === ui.course)
        .filter(h => !q || (h.title + ' ' + h.course).toLowerCase().includes(q))
        .sort((a, b) => {
          if (ui.sort === 'course' && a.course !== b.course) return a.course.localeCompare(b.course, 'zh-Hant');
          if (ORDER[a.st] !== ORDER[b.st]) return ORDER[a.st] - ORDER[b.st];
          const da = a.deadline ?? Infinity, db = b.deadline ?? Infinity;
          return a.st === 'todo' ? da - db : db - da;
        });

      const view = [showIgn, filter, ui.course, ui.sort, q].join('|');
      if (view !== seenView) seen = new Set();
      let html = shown.length ? shown.map((h, i) => {
        const left = h.st === 'todo' && h.deadline ? leftInfo(h.deadline, now) : null;
        const score = h.st === 'done' && h.score && h.score !== '-' ? `<span class="score">${esc(h.score)}</span>` : '';
        const canIgn = h.ign || h.wait || (h.st === 'missed' && lateOK(h) === false);
        return `
        <a class="item ${h.st}${h.urgent ? ' urgent' : ''}${h.ign ? ' ignored' : ''}${canIgn ? ' can-ign' : ''}${seen.has(h.href) ? ' still' : ''}" href="${esc(h.href)}" style="animation-delay:${Math.min(i, 12) * 28}ms">
          <div class="top-row"><span class="idx">${String(i + 1).padStart(2, '0')}</span><span class="tag">${h.wait ? TG.wait : TG[h.st]}</span>${h.st === 'missed' && lateOK(h) === false ? `<span class="tag nolate">${T.noLate}</span>` : ''}${h.wait ? `<span class="tag wait">${T.notOpen}</span>` : ''}
            ${left ? `<span class="when"><span class="left ${left.cls}">${left.text}</span>${h.wait ? `<span class="opens">${opensInfo(h.start, now)}</span>` : ''}</span>` : score}</div>
          ${canIgn ? `<span class="ign" role="button" tabindex="0" title="${h.ign ? T.unignore : T.ignore}" data-id="${esc(hwId(h))}">${h.ign ? T.unignore : T.ignore}</span>` : ''}
          <div class="title">${esc(h.title)}</div>
          <div class="sub"><span>${ICON.cal}${h.deadline ? fmt(h.deadline) : esc(h.termText)}</span>
            <span>${ICON.book}${esc(h.course)}</span></div>
        </a>`;
      }).join('') : `<div class="msg">${q ? T.noMatch : T.empty[Math.floor(emptyPick * T.empty.length)]}</div>`;
      if (ignList.length && (showIgn || filter === 'all' || ignList.some(h => h.st === filter))) {
        html += `<button type="button" class="ign-toggle">${showIgn ? T.hideIgnored : T.ignored(ignList.length)}</button>`;
      }
      // 內容完全一樣就不動 DOM
      if (html !== lastList) { $('.list').innerHTML = html; lastList = html; }
      seen = new Set(shown.map(h => h.href));
      seenView = view;
    }

    // ---------- 作業內容頁：截止時間旁邊顯示狀態和倒數 ----------
    function updateHomeworkPage(items, now) {
      const m = location.pathname.match(/^\/course\/homework\/(\d+)/);
      if (!m) return;
      // 開始／截止時間都是 "YYYY-MM-DD HH:MM"，最後一個就是截止時間（不看標籤文字，任何語言都適用）
      const dds = [...document.querySelectorAll('dl dd')].filter(dd =>
        !dd.closest('.fca-hw') && /^\d{4}-\d{2}-\d{2}\s+\d{1,2}:\d{2}/.test(dd.firstChild ? dd.firstChild.textContent.trim() : ''));
      const dd = dds[dds.length - 1];
      if (!dd) return;
      const t = dd.firstChild.textContent.trim().match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{1,2}):(\d{2})/);
      const deadline = new Date(+t[1], t[2] - 1, +t[3], +t[4], +t[5]).getTime();
      const h = items.find(x => hwId(x) === m[1]);
      const st = h ? h.st : (deadline < now ? null : 'open');
      let html = '';
      if (st === 'done') html = `<span class="t fca-done">${TG.done}</span>`;
      else if (st === 'missed') html = `<span class="t fca-missed">${TG.missed}</span>`;
      else if (st) {
        const left = leftInfo(deadline, now);
        html = (h ? `<span class="t fca-todo">${h.wait ? TG.wait : TG.todo}</span>` : '') +
          (h && h.wait ? `<span class="t fca-sub">${T.notOpen}</span>` : '') +
          `<span class="${left.cls === 'urgent' ? 'fca-missed' : left.cls === 'soon' ? 'fca-todo' : 'fca-sub'}">${left.text}</span>` +
          (h && h.wait ? `<span class="fca-sub">${opensInfo(h.start, now)}</span>` : '');
      }
      let box = dd.querySelector('.fca-hw');
      if (!html) { if (box) box.remove(); return; }
      if (!box) { box = document.createElement('span'); box.className = 'fca-hw'; dd.appendChild(box); }
      box.innerHTML = html;
    }

    // ---------- 課程作業列表：沒交的整列標底色 ----------
    function markHomeworkList() {
      if (!/^\/course\/homeworkList\/\d+/.test(location.pathname)) return;
      const now = new Date();
      document.querySelectorAll('table tbody tr').forEach(tr => {
        if (!tr.querySelector('a[href^="/course/homework/"]')) return;
        const submitTd = tr.querySelector('td.col-char2');
        if (!submitTd || submitTd.querySelector('.fa-check')) return;
        const dates = tr.querySelectorAll('td.col-date');
        const d = dates.length ? inferDate(dates[dates.length - 1].textContent, now) : null;
        tr.classList.add(d && d < now ? 'fca-row-missed' : 'fca-row-todo');
      });
    }

    // ---------- 匯出到行事曆（.ics）：未繳、還沒過期的作業 ----------
    function exportIcs() {
      if (!data) return;
      const now = Date.now();
      const list = data.items.filter(h => statusOf(h, now) === 'todo' && h.deadline);
      const z = ts => new Date(ts).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
      const e = v => String(v).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
      const enc = new TextEncoder();
      const fold = line => { // 每行最多 75 bytes，超過就折行（中文一個字 3 bytes）
        let out = '', cur = '', n = 0;
        for (const ch of line) {
          const b = enc.encode(ch).length;
          if (n + b > (out ? 74 : 75)) { out += (out ? '\r\n ' : '') + cur; cur = ''; n = 0; }
          cur += ch; n += b;
        }
        return out + (out ? '\r\n ' : '') + cur;
      };
      const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//STUST Flipclass Assistant//EN', 'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH', 'X-WR-CALNAME:FlipClass'];
      list.forEach(h => {
        const url = new URL(h.href, location.origin).href;
        L.push('BEGIN:VEVENT', `UID:fca-${hwId(h) || encodeURIComponent(h.href)}@flipclass.stust.edu.tw`, `DTSTAMP:${z(now)}`,
          `DTSTART:${z(h.deadline - 30 * 60000)}`, `DTEND:${z(h.deadline)}`, `SUMMARY:${e(h.title)}`,
          `DESCRIPTION:${e(h.course + '\n' + url)}`, `URL:${url}`,
          'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${e(h.title)}`, 'TRIGGER:-P1D', 'END:VALARM',
          'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${e(h.title)}`, 'TRIGGER:-PT3H', 'END:VALARM', 'END:VEVENT');
      });
      L.push('END:VCALENDAR');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([L.map(fold).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' }));
      a.download = 'flipclass-assignments.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }

    // ---------- 我的課表：從課程大綱抓上課時間自動填入（只顯示，不會存到網站） ----------
    const TT_KEY = 'fca-tt-v1';
    const TT_MS = 7 * DAY_MS;
    const CN = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
    function periodOf(label) { // 「第十一節」→ 11
      const m = label.match(/第\s*([一二三四五六七八九十\d]+)\s*節/);
      if (!m) return null;
      const t = m[1];
      if (/^\d+$/.test(t)) return +t;
      const i = t.indexOf('十');
      if (i < 0) return CN[t] || null;
      return (i ? CN[t[0]] : 1) * 10 + (t[i + 1] ? CN[t[i + 1]] : 0);
    }
    function syllabusSlots(list) {
      // 課程大綱在另一個網域，不能直接 fetch：用看不見的 iframe 打開，裡面的這支腳本會把上課時間 postMessage 回來
      return new Promise(resolve => {
        const got = {}, frames = [];
        let left = list.length;
        const finish = () => { clearTimeout(timer); window.removeEventListener('message', onMsg); frames.forEach(f => f.remove()); resolve(got); };
        const timer = setTimeout(finish, 20000);
        function onMsg(ev) {
          const d = ev.data;
          if (ev.origin !== 'https://webap.stust.edu.tw' || !d || d.fcaTimetable !== 1 || typeof d.code !== 'string' || d.code in got) return;
          got[d.code] = (Array.isArray(d.slots) ? d.slots : []).filter(x => x && x.day >= 1 && x.day <= 7 && x.p >= 1 && x.p <= 20)
            .map(x => ({ day: +x.day, p: +x.p, room: String(x.room || '').slice(0, 40) }));
          if (--left <= 0) finish();
        }
        window.addEventListener('message', onMsg);
        list.forEach(c => {
          const f = document.createElement('iframe');
          f.src = c.src;
          f.tabIndex = -1;
          f.setAttribute('aria-hidden', 'true');
          f.style.cssText = 'position:absolute;left:-9999px;top:0;width:10px;height:10px;border:0;visibility:hidden';
          document.body.appendChild(f);
          frames.push(f);
        });
      });
    }
    async function loadTimetable(force) {
      if (!force) {
        try { const c = JSON.parse(localStorage.getItem(TT_KEY) || 'null'); if (c && Date.now() - c.time < TT_MS) return c; } catch (e) { /* ignore */ }
      }
      const courses = await getCourses();
      if (!courses) return null;
      const infos = (await mapLimit(courses, 3, async c => {
        try {
          const { doc } = await fetchDoc('/course/info/' + c.id);
          const f = doc.querySelector('iframe[src*="webap.stust.edu.tw/courinfo/"]');
          if (!f) return null;
          const u = new URL(f.getAttribute('src'), location.href);
          if (u.origin !== 'https://webap.stust.edu.tw') return null;
          return { ...c, src: u.href, code: u.searchParams.get('subcode'), term: +u.searchParams.get('year') * 10 + +u.searchParams.get('semes') };
        } catch (e) { return null; }
      })).filter(x => x && x.code);
      if (!infos.length) return { time: Date.now(), items: [] };
      const term = Math.max(...infos.map(x => x.term)); // 只要這學期的課
      const cur = infos.filter(x => x.term === term);
      const got = await syllabusSlots(cur);
      if (!Object.keys(got).length) throw new Error('no syllabus');
      const tt = { time: Date.now(), items: cur.flatMap(c => (got[c.code] || []).map(x => ({ ...x, id: c.id, name: c.name }))) };
      try { localStorage.setItem(TT_KEY, JSON.stringify(tt)); } catch (e) { /* ignore */ }
      return tt;
    }
    function renderTimetable(tt) {
      const table = [...document.querySelectorAll('table')].find(t => t.tBodies[0] && periodOf(t.tBodies[0].textContent || ''));
      if (!table) return;
      table.querySelectorAll('.fca-tt').forEach(e => e.remove());
      const rows = {};
      [...table.tBodies[0].rows].forEach(tr => { const p = tr.cells[0] && periodOf(tr.cells[0].textContent); if (p) rows[p] = tr; });
      tt.items.forEach(x => {
        const td = rows[x.p] && rows[x.p].cells[x.day];
        if (!td) return;
        const div = document.createElement('div');
        div.className = 'fca-tt';
        div.innerHTML = `<a href="/course/${esc(x.id)}">${esc(x.name.replace(/_[^_]*$/, ''))}</a>${x.room ? `<small>${esc(x.room)}</small>` : ''}`;
        td.appendChild(div);
      });
    }
    async function mountTimetable() {
      if (location.pathname !== '/dashboard/myTimeTable') return;
      const setting = document.querySelector('a[data-url*="myTimeTableSetting"]');
      const note = document.createElement('span');
      note.className = 'fca-nav fca-tt-note';
      if (setting) setting.after(note); else return;
      const run = async force => {
        note.textContent = T.ttLoading;
        try {
          const tt = await loadTimetable(force);
          if (!tt) { note.remove(); return; }
          renderTimetable(tt);
          note.innerHTML = `${esc(T.ttNote)} · <a href="#">${esc(T.ttReload)}</a>`;
          note.querySelector('a').addEventListener('click', e => { e.preventDefault(); run(true); });
        } catch (e) {
          note.innerHTML = `${esc(T.ttFail)} · <a href="#">${esc(T.ttReload)}</a>`;
          note.querySelector('a').addEventListener('click', ev => { ev.preventDefault(); run(true); });
        }
      };
      run(false);
    }

    // ---------- 首頁「我的課程」：正在上課的課排到最前面（沒在上課就排今天的下一堂） ----------
    // 節次時間照「我的課表」頁的表頭（第十節表上沒有）
    const PERIOD = {
      1: '08:10-09:00', 2: '09:10-10:00', 3: '10:10-11:00', 4: '11:10-12:00', 5: '12:50-13:40', 6: '13:50-14:40', 7: '14:50-15:40',
      8: '15:50-16:40', 9: '16:50-17:40', 11: '18:20-19:05', 12: '19:05-19:50', 13: '20:00-20:45', 14: '20:45-21:30'
    };
    const toMin = s => +s.slice(0, 2) * 60 + +s.slice(3, 5);
    const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    function todaySpans(tt, now) {
      // 同一門課連續的節次合成一段（中間下課 10 分鐘），早上、下午分開的就是兩段
      const day = now.getDay() || 7;
      const slots = tt.items.filter(x => x.day === day && PERIOD[x.p])
        .map(x => ({ id: String(x.id), room: x.room, start: toMin(PERIOD[x.p]), end: toMin(PERIOD[x.p].slice(6)) }))
        .sort((a, b) => a.id.localeCompare(b.id) || a.start - b.start);
      const spans = [];
      slots.forEach(x => {
        const last = spans[spans.length - 1];
        if (last && last.id === x.id && x.start - last.end <= 15) last.end = Math.max(last.end, x.end);
        else spans.push({ ...x });
      });
      return spans;
    }
    let pinShown = new Set(); // 每分鐘重畫時，已經顯示過的卡片不再播進場動畫
    function pinCourses(tt) {
      const lis = [...document.querySelectorAll('li.col-md-6')].filter(li => li.querySelector('a[href^="/course/"]'));
      if (!lis.length) return;
      const ul = lis[0].parentElement;
      if ([...ul.children].some(li => !lis.includes(li))) return; // 版面跟預期不同就不動
      lis.forEach((li, i) => {
        if (li.dataset.fcaOrder === undefined) li.dataset.fcaOrder = i;
        li.classList.remove('fca-now-li', 'fca-next-li');
        li.querySelectorAll('.fca-now').forEach(e => e.remove());
      });
      lis.sort((a, b) => a.dataset.fcaOrder - b.dataset.fcaOrder).forEach(li => ul.appendChild(li)); // 先還原原本順序
      const d = new Date(), m = d.getHours() * 60 + d.getMinutes();
      const spans = todaySpans(tt, d);
      const now = spans.filter(s => m >= s.start - 10 && m < s.end);
      const next = now.length ? [] : spans.filter(s => s.start > m).sort((a, b) => a.start - b.start).slice(0, 1);
      const shownNow = new Set();
      [...now, ...next].reverse().forEach(s => {
        const li = lis.find(l => l.querySelector(`a[href="/course/${s.id}"]`));
        if (!li) return;
        const isNow = now.includes(s);
        li.classList.add(isNow ? 'fca-now-li' : 'fca-next-li');
        // 卡片右邊一欄資訊：狀態、教室、時間、剩幾分鐘、上課進度（不蓋縮圖）
        const box = li.querySelector('.fs-imageEx') || li;
        const started = m >= s.start;
        const pct = started ? Math.min(100, Math.round((m - s.start) / (s.end - s.start) * 100)) : 0;
        const right = T.dur(started ? s.end - m : s.start - m);
        const b = document.createElement('div');
        const key = `${s.id}|${isNow}`;
        b.className = 'fca-now' + (isNow ? '' : ' next') + (pinShown.has(key) ? ' still' : '');
        shownNow.add(key);
        b.innerHTML = '<span class="topo"></span>' + `<div class="r1"><span class="pill"><span class="tag"><span class="dot"></span>${esc(isNow ? T.nowClass : T.nextClass)}</span>` +
          (s.room ? `<span class="room">${esc(s.room)}</span>` : '') + '</span></div>' +
          `<div class="cap">${esc(started ? T.capEnd : T.capStart)}</div><div class="cd">${esc(right)}</div>` +
          `<div class="r3"><span class="t"><b>${hhmm(s.start)}</b> – ${hhmm(s.end)}</span>` +
          `<span class="bar">${isNow ? `<i style="width:${pct}%"></i>` : ''}</span></div>` +
          '<span class="brk a"><i></i><i></i><i></i></span><span class="brk b"><i></i><i></i><i></i></span>' +
          '<span class="deco"><i class="rule"></i><i class="sq"></i><b>COURSE</b></span>';
        box.appendChild(b);
        ul.prepend(li);
      });
      pinShown = shownNow;
    }
    function mountNowCourse() {
      if (!/^\/(dashboard\/?)?$/.test(location.pathname)) return;
      let tt = null;
      try { tt = JSON.parse(localStorage.getItem(TT_KEY) || 'null'); } catch (e) { /* ignore */ }
      const go = () => { if (tt) pinCourses(tt); };
      go();
      setInterval(go, 60 * 1000);
      // 還沒有課表資料（或超過一週）就在背景抓一次，跟「我的課表」共用快取
      if (!tt || Date.now() - tt.time >= TT_MS) {
        whenIdle(async () => { try { const t2 = await loadTimetable(true); if (t2) { tt = t2; go(); } } catch (e) { /* ignore */ } });
      }
    }

    // ---------- 是否允許遲交（只查已過期的，查過就記住） ----------
    // 作業列表沒有這個欄位，要看作業內容頁的「Allow late submission / 允許遲交」那一行
    const LATE_KEY = 'fca-late-v1';
    let late = {};
    try { late = JSON.parse(localStorage.getItem(LATE_KEY) || '{}') || {}; } catch (e) { /* ignore */ }
    const hwId = h => (String(h.href).match(/\/course\/homework\/(\d+)/) || [])[1];
    function lateOK(h) { const id = hwId(h); return id && id in late ? late[id] : undefined; }
    async function fetchLate(h) {
      const { doc } = await fetchDoc(h.href);
      for (const dt of doc.querySelectorAll('dt')) {
        if (!/late|遲交|迟交|補交|补交|逾期/i.test(dt.textContent)) continue;
        const dd = dt.nextElementSibling;
        if (!dd) break;
        const v = dd.textContent.trim();
        return !/^(no|否|不)/i.test(v) && !/不允許|不允许|不可/.test(v);
      }
      return undefined; // 頁面上沒有這一行
    }
    let lateBusy = false;
    function checkLate() {
      if (lateBusy || !data) return;
      const now = Date.now();
      const todo = data.items.filter(h => statusOf(h, now) === 'missed' && hwId(h) && !(hwId(h) in late));
      if (!todo.length) return;
      lateBusy = true;
      whenIdle(async () => {
        try {
          await mapLimit(todo, 3, async h => {
            try { const v = await fetchLate(h); if (v !== undefined) late[hwId(h)] = v; } catch (e) { /* 下次再試 */ }
          });
          try { localStorage.setItem(LATE_KEY, JSON.stringify(late)); } catch (e) { /* ignore */ }
          render();
        } finally { lateBusy = false; }
      });
    }

    let refreshing = false;
    async function refresh(force) {
      if (refreshing) return; // 正在抓就不要重複抓
      refreshing = true;
      const btn = $('.refresh');
      btn.classList.add('spin');
      if (!data) skeleton();
      try {
        data = await loadAll(force);
      } catch (e) {
        lastList = '';
        $('.list').innerHTML = `<div class="msg">${T.error}</div>`;
        return;
      } finally {
        btn.classList.remove('spin');
        refreshing = false;
      }
      if (!data) { // 沒登入就不顯示
        host.remove();
        document.querySelectorAll('.fca-nav').forEach(e => e.remove());
        return;
      }
      render();
      checkLate();
    }

    // ---------- 放進網站導覽列 ----------
    // 電腦版：上方導覽列「我的課程」左邊；手機版：上方 ☰ 列、👤 圖示左邊。
    // 找不到導覽列的頁面才用右下角浮動按鈕。
    const BADGE_STYLE = 'margin-left:4px';
    function mountNav() {
      const open = e => { e.preventDefault(); setOpen(true); };

      const myCourses = document.querySelector('nav.fs-sysbar ul.navbar-right a[href="/dashboard"]');
      const li0 = myCourses && myCourses.closest('li');
      if (li0) {
        const li = document.createElement('li');
        li.className = 'fca-nav';
        li.innerHTML = `<a href="#" title="${T.title}"><span class="text">${T.fab}</span><span class="fca-nav-badge" style="${BADGE_STYLE}"></span></a>`;
        li.firstChild.addEventListener('click', open);
        li0.before(li);

        // 右上角：插件名稱和版本，點了開 GitHub
        const nav = li0.closest('nav');
        const about = document.createElement('div');
        about.className = 'fca-nav fca-about';
        about.innerHTML = `<a href="${REPO}" target="_blank" rel="noopener" title="GitHub">STUST Flipclass Assistant<br>v${VERSION}</a>`;
        if (getComputedStyle(nav).position === 'static') nav.style.position = 'relative';
        nav.appendChild(about);
        const ul = li0.closest('ul');
        const aboutLi = document.createElement('li');
        aboutLi.className = 'fca-nav fca-about-li';
        aboutLi.innerHTML = `<a href="${REPO}" target="_blank" rel="noopener" title="STUST Flipclass Assistant · GitHub">v${VERSION}</a>`;
        ul.appendChild(aboutLi);
        // 導覽列被擠成兩行時：先藏版本標示，還是放不下就把「作業」按鈕左右留白縮小
        const brandEl = nav.querySelector('.navbar-header');
        const wrapped = () => innerWidth >= 768 && brandEl &&
          ul.getBoundingClientRect().top - brandEl.getBoundingClientRect().top > 10;
        fitNav = () => {
          nav.classList.remove('fca-tight');
          aboutLi.style.display = '';
          if (wrapped()) aboutLi.style.display = 'none';
          if (wrapped()) nav.classList.add('fca-tight');
        };
        fitNav();
        window.addEventListener('resize', fitNav);
        window.addEventListener('load', fitNav, { once: true });
        $('.fab').classList.add('nd');
      }

      // 電腦版：日夜切換放在左上角網站名稱右邊
      const brand = document.querySelector('nav.fs-sysbar .navbar-header > .navbar-brand');
      if (brand) {
        const d = document.createElement('a');
        d.href = '#';
        d.className = 'navbar-brand fca-nav fca-theme';
        d.style.marginLeft = '4px';
        d.innerHTML = '<span class="font-icon fas" aria-hidden="true"></span>';
        d.addEventListener('click', toggleDark);
        brand.after(d);
      }

      const btns = document.querySelector('.navbar-header .fs-navbar-btns');
      if (btns) {
        const a = document.createElement('a');
        a.href = '#';
        a.className = 'navbar-brand fca-nav';
        a.title = T.title;
        a.setAttribute('aria-label', T.title);
        a.innerHTML = `<span class="font-icon far fa-clipboard" aria-hidden="true"></span><span class="fca-nav-badge" style="${BADGE_STYLE}"></span>`;
        a.addEventListener('click', open);
        btns.prepend(a);
        const d = document.createElement('a');
        d.href = '#';
        d.className = 'navbar-brand fca-nav fca-theme';
        d.innerHTML = '<span class="font-icon fas" aria-hidden="true"></span>';
        d.addEventListener('click', toggleDark);
        btns.prepend(d);
        $('.fab').classList.add('nm');
      }
    }

    // Dashboard「Recent Event」區塊：More 移到左邊，右邊放「Show all assignments」
    function mountRecentEvent() {
      const more = [...document.querySelectorAll('a[href="/dashboard/latestEvent"]')]
        .find(a => a.closest('.text-right'));
      const row = more && more.closest('.text-right');
      if (!row || row.querySelector('.fca-showall')) return;
      row.style.display = 'flex';
      row.style.justifyContent = 'space-between';
      row.style.alignItems = 'center';
      const a = document.createElement('a');
      a.href = '#';
      a.className = 'fca-nav fca-showall';
      a.textContent = T.showAll;
      a.addEventListener('click', e => { e.preventDefault(); setOpen(true); });
      row.appendChild(a);
    }

    // ---------- 開關抽屜 ----------
    // 抽屜從網站上方那條導覽列的下緣開始，佔滿剩下的高度
    function navBottom() {
      let b = 0;
      document.querySelectorAll('#page-sysbar nav, .fs-mobile-navbar nav').forEach(n => {
        const r = n.getBoundingClientRect();
        if (r.height > 0) b = Math.max(b, r.bottom);
      });
      return Math.max(0, Math.round(b));
    }
    function syncTop() { host.style.setProperty('--top', navBottom() + 'px'); }

    let isOpen = false, prevOverflow = '';
    function setOpen(open) {
      if (open === isOpen) return;
      isOpen = open;
      if (open) {
        syncTop();
        prevOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = 'hidden'; // 開著時背景頁面不捲動
        nextEmpty();
        if (data) { seenView = null; lastList = ''; render(); } // 重新播放卡片進場動畫
        // 每次打開都在背景更新一次（先顯示快取，抓完自動換新）；1 分鐘內重複開關就不重抓
        if (!data || Date.now() - data.time > 60 * 1000) refresh(true);
      } else {
        document.documentElement.style.overflow = prevOverflow;
      }
      host.classList.toggle('open', open);
      // 面板開著時把網站導覽列墊到面板上面，語言／帳號下拉選單才不會被蓋住
      document.documentElement.classList.toggle('fca-open', open);
      if (open) setTimeout(() => $('.close').focus({ preventScroll: true }), 50);
    }

    $('.fab').addEventListener('click', () => setOpen(true));
    $('.close').addEventListener('click', () => setOpen(false));
    $('.mask').addEventListener('click', () => setOpen(false));
    $('.refresh').addEventListener('click', () => refresh(true));
    // All 的 +N：滑過時合併成總數（數字用 rAF 跑上去／跑回來）
    function mergeStat(k, on, instant) {
      const st = $('.stat.' + k), num = st && st.querySelector('.num[data-b]');
      if (!num) return;
      st.classList.toggle('merge', on);
      const from = +num.textContent, to = +(on ? num.dataset.b : num.dataset.a);
      cancelAnimationFrame(num._raf);
      if (instant || from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { num.textContent = to; return; }
      const t0 = performance.now(), D = 420;
      const step = t => {
        const p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3);
        num.textContent = Math.round(from + (to - from) * e);
        if (p < 1) num._raf = requestAnimationFrame(step);
      };
      num._raf = requestAnimationFrame(step);
    }
    $('.stats').addEventListener('pointerover', e => {
      const st = e.target.closest('.stat');
      const k = st && ['todo', 'all'].find(x => st.classList.contains(x));
      if (k && k !== hotStat) { if (hotStat) mergeStat(hotStat, false); hotStat = k; mergeStat(k, true); }
    });
    $('.stats').addEventListener('pointerout', e => {
      const to = e.relatedTarget;
      if (hotStat && e.target.closest('.stat.' + hotStat) && !(to && to.closest && to.closest('.stat.' + hotStat))) { mergeStat(hotStat, false); hotStat = ''; }
    });
    $('.stats').addEventListener('click', e => {
      const b = e.target.closest('button[data-f]');
      if (b && (b.dataset.f !== filter || showIgn)) { filter = b.dataset.f; showIgn = false; nextEmpty(); render(); $('.list').scrollTop = 0; }
    });
    // 忽略／取消忽略（按鈕在作業連結裡面，不要觸發換頁）
    function toggleIgnore(el) {
      const id = el.dataset.id;
      if (!id) return;
      const item = el.closest('.item');
      if (!item || item.classList.contains('leaving')) return;
      if (ignored[id]) delete ignored[id]; else ignored[id] = Date.now();
      saveIgnored();
      touchSync('ignore');
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || !item.animate) { render(); return; }
      // 先讓那一條掃過整張卡，再把卡片收起來，最後才重畫清單
      item.classList.add('leaving');
      const h = item.offsetHeight;
      item.animate([
        { height: h + 'px', marginTop: '8px', paddingTop: '12px', paddingBottom: '12px', opacity: 1, transform: 'none' },
        { height: '0px', marginTop: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0, transform: 'translateX(24px)' }
      ], { duration: 260, delay: 300, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' })
        .finished.then(render, render);
    }
    $('.list').addEventListener('click', e => {
      const ign = e.target.closest('.ign');
      if (ign) { e.preventDefault(); e.stopPropagation(); toggleIgnore(ign); return; }
      if (e.target.closest('.ign-toggle')) { showIgn = !showIgn; nextEmpty(); render(); $('.list').scrollTop = 0; }
    });
    $('.list').addEventListener('keydown', e => {
      const ign = e.target.closest('.ign');
      if (ign && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); toggleIgnore(ign); }
    });
    $('.search input').addEventListener('input', e => { query = e.target.value; render(); });
    $('.tools .course').addEventListener('change', e => { ui.course = e.target.value; saveUI(); nextEmpty(); render(); $('.list').scrollTop = 0; });
    $('.tools .sort').addEventListener('change', e => { ui.sort = e.target.value; saveUI(); render(); });
    $('.ics').addEventListener('click', exportIcs);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen) setOpen(false); });
    window.addEventListener('resize', () => { if (isOpen) syncTop(); });

    // 夜間模式切換：導覽列的月亮／太陽、面板標題的按鈕
    function toggleDark(e) {
      if (e) e.preventDefault();
      setDark(!document.documentElement.hasAttribute('data-fca-dark'), true);
      touchSync('dark');
    }
    function syncDarkUI(on) {
      host.classList.toggle('dark', on);
      const label = on ? T.light : T.dark;
      const tb = $('.theme');
      tb.innerHTML = on ? ICON.sun : ICON.moon;
      tb.title = label; tb.setAttribute('aria-label', label);
      document.querySelectorAll('.fca-theme').forEach(el => {
        const a = el.tagName === 'A' ? el : el.querySelector('a');
        a.title = label; a.setAttribute('aria-label', label);
        el.querySelector('.font-icon').className = 'font-icon fas ' + (on ? 'fa-sun' : 'fa-moon');
      });
    }
    $('.theme').addEventListener('click', () => toggleDark());
    darkHooks.push(syncDarkUI);

    // ---------- 自訂頭像（只存在這個瀏覽器，別人看不到） ----------
    const AVATAR_KEY = 'fca-avatar';
    const AVATAR_MAX = 48000;
    function applyAvatar() {
      let url = null;
      try { url = localStorage.getItem(AVATAR_KEY); } catch (e) { /* ignore */ }
      document.querySelectorAll('img.fs-user-info-photo').forEach(img => {
        if (!img.dataset.fcaOrig) img.dataset.fcaOrig = img.src;
        img.src = url || img.dataset.fcaOrig;
        img.style.objectFit = 'cover';
        img.style.aspectRatio = '1';
      });
      document.querySelectorAll('.fca-av-reset').forEach(b => { b.style.display = url ? '' : 'none'; });
    }
    // 選圖片 → 跳出裁切視窗：拖曳移動、滾輪／拉桿縮放，圓框內就是頭像
    const crop = { img: null, base: 1, zoom: 1, x: 0, y: 0, size: 0 };
    function cropClamp() {
      const sc = crop.base * crop.zoom, w = crop.img.naturalWidth * sc, h = crop.img.naturalHeight * sc;
      crop.x = Math.min(0, Math.max(crop.size - w, crop.x));
      crop.y = Math.min(0, Math.max(crop.size - h, crop.y));
    }
    function cropDraw() {
      cropClamp();
      $('.stage img').style.transform = `translate(${crop.x}px,${crop.y}px) scale(${crop.base * crop.zoom})`;
    }
    function cropZoomTo(z, cx, cy) { // 以 (cx, cy) 為中心縮放
      z = Math.min(4, Math.max(1, z));
      const k = z / crop.zoom;
      crop.x = cx - (cx - crop.x) * k;
      crop.y = cy - (cy - crop.y) * k;
      crop.zoom = z;
      $('.zoom-row input').value = z;
      cropDraw();
    }
    function openCrop(src) {
      const im = $('.stage img');
      im.onload = () => {
        crop.img = im;
        $('.crop').classList.add('on');
        crop.size = $('.stage').clientWidth;
        crop.base = crop.size / Math.min(im.naturalWidth, im.naturalHeight); // 剛好蓋滿圓框
        crop.zoom = 1;
        crop.x = (crop.size - im.naturalWidth * crop.base) / 2;
        crop.y = (crop.size - im.naturalHeight * crop.base) / 2;
        $('.zoom-row input').value = 1;
        cropDraw();
        $('.crop-save').focus({ preventScroll: true });
      };
      im.src = src;
    }
    function closeCrop() { $('.crop').classList.remove('on'); $('.stage img').removeAttribute('src'); }
    function saveCrop() {
      // 縮到 256px、存成 JPEG；太大就降畫質，才放得進自我介紹欄位（上限約 6.5 萬字）
      const out = 256, sc = crop.base * crop.zoom, c = document.createElement('canvas');
      c.width = c.height = out;
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(crop.img, -crop.x / sc, -crop.y / sc, crop.size / sc, crop.size / sc, 0, 0, out, out);
      let url = '';
      for (const q of [0.9, 0.8, 0.7, 0.6, 0.5]) { url = c.toDataURL('image/jpeg', q); if (url.length <= AVATAR_MAX) break; }
      try { localStorage.setItem(AVATAR_KEY, url); } catch (e) { alert(e); }
      closeCrop();
      applyAvatar();
      touchSync('avatar');
    }
    (function wireCrop() {
      const stage = $('.stage');
      let drag = null;
      stage.addEventListener('pointerdown', e => {
        drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: crop.x, y: crop.y };
        stage.setPointerCapture(e.pointerId);
        stage.classList.add('drag');
      });
      stage.addEventListener('pointermove', e => {
        if (!drag || e.pointerId !== drag.id) return;
        crop.x = drag.x + e.clientX - drag.sx;
        crop.y = drag.y + e.clientY - drag.sy;
        cropDraw();
      });
      const end = () => { drag = null; stage.classList.remove('drag'); };
      stage.addEventListener('pointerup', end);
      stage.addEventListener('pointercancel', end);
      stage.addEventListener('wheel', e => {
        e.preventDefault();
        const r = stage.getBoundingClientRect();
        cropZoomTo(crop.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08), e.clientX - r.left, e.clientY - r.top);
      }, { passive: false });
      $('.zoom-row input').addEventListener('input', e => cropZoomTo(+e.target.value, crop.size / 2, crop.size / 2));
      $('.crop-cancel').addEventListener('click', closeCrop);
      $('.crop-save').addEventListener('click', saveCrop);
      $('.crop').addEventListener('click', e => { if (e.target === $('.crop')) closeCrop(); });
      $('.crop').addEventListener('keydown', e => {
        if (e.key === 'Escape') { e.stopPropagation(); closeCrop(); }
        if (e.key === 'Enter') saveCrop();
      });
    })();
    function pickAvatar() {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = () => {
        const f = input.files && input.files[0];
        if (!f) return;
        const fr = new FileReader();
        fr.onload = () => openCrop(fr.result);
        fr.readAsDataURL(f);
      };
      input.click();
    }
    function mountAvatar() {
      document.querySelectorAll('img.fs-user-info-photo').forEach(img => {
        const wrap = img.parentElement;
        if (wrap.querySelector('.fca-av')) return;
        wrap.style.position = 'relative';
        wrap.style.display = 'inline-block';
        const btnCss = 'position:absolute;width:30px;height:30px;border-radius:50%;border:2px solid #fff;' +
          'background:#2a2d34;color:#fff;cursor:pointer;display:grid;place-items:center;padding:0;font-size:13px;' +
          'opacity:0;transition:opacity .15s';
        const cam = document.createElement('button');
        cam.type = 'button';
        cam.className = 'fca-av';
        cam.title = T.avatar;
        cam.setAttribute('aria-label', T.avatar);
        cam.style.cssText = btnCss + ';right:2px;bottom:2px';
        cam.innerHTML = '<span class="fas fa-camera" aria-hidden="true"></span>';
        cam.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); pickAvatar(); });
        const reset = document.createElement('button');
        reset.type = 'button';
        reset.className = 'fca-av fca-av-reset';
        reset.title = T.avatarReset;
        reset.setAttribute('aria-label', T.avatarReset);
        reset.style.cssText = btnCss + ';left:2px;bottom:2px';
        reset.innerHTML = '<span class="fas fa-undo" aria-hidden="true"></span>';
        reset.addEventListener('click', e => {
          e.preventDefault(); e.stopPropagation();
          try { localStorage.removeItem(AVATAR_KEY); } catch (err) { /* ignore */ }
          applyAvatar();
          touchSync('avatar');
        });
        wrap.append(cam, reset);
        const show = v => wrap.querySelectorAll('.fca-av').forEach(b => { b.style.opacity = v; });
        wrap.addEventListener('mouseenter', () => show('1'));
        wrap.addEventListener('mouseleave', () => show('0'));
        wrap.addEventListener('focusin', () => show('1'));
        // 觸控裝置沒有滑鼠移入，點頭像就顯示按鈕
        img.addEventListener('click', () => show('1'));
      });
      applyAvatar();
    }

    // ---------- 跨電腦同步：頭像和夜間模式存在 FlipClass 個人資訊的「自我介紹」 ----------
    // FlipClass 沒有頭像欄位，自我介紹是唯一能存東西的地方（純文字，最多 65535 字）。
    // 格式：FCA2.<夜間修改時間>.<夜間 1/0/->.<頭像修改時間>.<頭像 JPEG base64 或 ->.<忽略清單修改時間>.<忽略的作業編號,逗號分隔 或 ->
    // （忽略清單接在最後面，舊版讀得懂前半段，不會因此出錯）
    // 頭像和夜間模式各自比時間、新的為準，這樣在 B 電腦切夜間模式不會把 A 電腦設的頭像蓋掉。
    const SYNC_KEY = 'fca-sync-v1';
    const SYNC_MS = 2 * 60 * 1000;
    // base64 的「=」只會出現在最後，所以頭像抓到「=」就結束，不會把後面黏著的字吃進來
    const SYNC_RE = /FCA2\.(\d+)\.([01-])\.(\d+)\.([A-Za-z0-9+/]+={0,2}|-)(?:\.(\d+)\.(\d+(?:,\d+)*|-))?/;
    const SYNC_OLD = /FCA1\.(\d+)\.([01-])\.([A-Za-z0-9+/]+={0,2}|-)/; // v2.2.0 的舊格式
    const SYNC_ANY = /FCA[12]\.[0-9A-Za-z+/=.,-]+/g;
    let sync = { td: 0, ta: 0, ti: 0, pulled: 0 };
    try { sync = { ...sync, ...JSON.parse(localStorage.getItem(SYNC_KEY) || '{}') }; } catch (e) { /* ignore */ }
    // 時間在未來的同步時間戳記不可信（會讓之後的每次變更都被當成比較舊而蓋掉），當成沒有
    const sane = t => (t > Date.now() + 5 * 60000 ? 0 : t);
    ['td', 'ta', 'ti'].forEach(k => { sync[k] = sane(sync[k]); });
    const saveSync = () => { try { localStorage.setItem(SYNC_KEY, JSON.stringify(sync)); } catch (e) { /* ignore */ } };
    function localSync() {
      let av = null, dk = null;
      try { av = localStorage.getItem(AVATAR_KEY); dk = localStorage.getItem(DARK_KEY); } catch (e) { /* ignore */ }
      return { av, dk };
    }
    // v2.2.2 的解析錯誤會把後面黏著的「FCA1」吃進頭像，圖片就壞了：只留合法的 base64 部分
    try {
      const av0 = localStorage.getItem(AVATAR_KEY);
      const m0 = av0 && av0.match(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}/);
      if (m0 && m0[0] !== av0) localStorage.setItem(AVATAR_KEY, m0[0]);
    } catch (e) { /* ignore */ }
    if (sync.t) { // 舊版只有一個時間：真的有設定的那項才沿用，沒設定的不算數
      const { av, dk } = localSync();
      sync.ta = av ? sync.t : 0; sync.td = dk !== null ? sync.t : 0;
      delete sync.t; saveSync();
    }
    let pushTimer = 0;
    function touchSync(what) {
      sync[{ dark: 'td', avatar: 'ta', ignore: 'ti' }[what]] = Date.now(); saveSync();
      clearTimeout(pushTimer);
      pushTimer = setTimeout(() => syncNow(true).catch(() => {}), 1500);
    }
    async function profileForm() {
      // 一律從「我的個人資訊」轉址進去，確保改的是自己的資料
      const page = await fetch('/user/?action=mgr&mod=user&op=info', { credentials: 'include' }).then(r => r.text());
      const link = new DOMParser().parseFromString(page, 'text/html').querySelector('[data-target="#userEditModal"]');
      if (!link) throw new Error('no profile');
      const j = await fetch(link.dataset.url, { credentials: 'include', headers: { 'X-Requested-With': 'XMLHttpRequest' } }).then(r => r.json());
      const f = new DOMParser().parseFromString(j.data.html, 'text/html').querySelector('form');
      const val = n => (f.querySelector(`[name="${n}"]`) || {}).value || '';
      return { action: f.getAttribute('action'), site: val('personalSite'), intro: val('selfIntroduction'), csrf: val('anticsrf') };
    }
    function parseRemote(intro) {
      const text = intro.replace(/<[^>]*>/g, '\n'); // 換成換行，免得兩行資料黏在一起
      const fine = s => s === '-' || s.length % 4 === 0; // 被截斷的頭像不要用
      let m = text.match(SYNC_RE);
      if (m) return { td: +m[1], dk: m[2], ta: fine(m[4]) ? +m[3] : 0, av: m[4], ti: +(m[5] || 0), ig: m[6] && m[6] !== '-' ? m[6].split(',') : [] };
      m = text.match(SYNC_OLD);
      // 舊格式的「-」可能是別台電腦沒設定就蓋上去的，當成沒資料
      if (m) return { td: m[2] === '-' ? 0 : +m[1], dk: m[2], ta: m[3] === '-' || !fine(m[3]) ? 0 : +m[1], av: m[3], ti: 0, ig: [] };
      return { td: 0, dk: '-', ta: 0, av: '-', ti: 0, ig: [] };
    }
    // 讀雲端 → 每一項比時間、新的蓋舊的 → 本機有比較新的就寫回去
    async function syncNow(force) {
      if (!force && Date.now() - sync.pulled < SYNC_MS) return;
      const f = await profileForm();
      sync.pulled = Date.now(); saveSync();
      const r = parseRemote(f.intro);
      r.td = sane(r.td); r.ta = sane(r.ta); r.ti = sane(r.ti);
      let changed = false;
      try {
        if (r.ta > sync.ta) {
          if (r.av === '-') localStorage.removeItem(AVATAR_KEY); else localStorage.setItem(AVATAR_KEY, 'data:image/jpeg;base64,' + r.av);
          sync.ta = r.ta; changed = true;
        }
        if (r.td > sync.td) {
          if (r.dk === '-') localStorage.removeItem(DARK_KEY); else localStorage.setItem(DARK_KEY, r.dk);
          sync.td = r.td; changed = true;
        }
      } catch (e) { /* ignore */ }
      if (r.ti > sync.ti) { // 忽略清單整份以比較新的為準（這樣「取消忽略」也能同步）
        ignored = Object.fromEntries(r.ig.map(id => [id, r.ti]));
        saveIgnored();
        sync.ti = r.ti;
        if (data) render();
      }
      saveSync();
      if (changed) { applyAvatar(); setDark(darkPref(), false); }
      const { av, dk } = localSync();
      // 本機舊版就設好、還沒上傳過的，補一個時間
      if (!sync.ta && av && !r.ta) sync.ta = Date.now();
      if (!sync.td && dk !== null && !r.td) sync.td = Date.now();
      if (!sync.ti && Object.keys(ignored).length && !r.ti) sync.ti = Date.now();
      saveSync();
      if (!sync.ta && !sync.td && !sync.ti) return;
      // 保留使用者自己寫的自我介紹，只換掉舊的同步資料
      const line = `<div>FCA2.${sync.td}.${dk === null ? '-' : dk}.${sync.ta}.${av ? av.split(',')[1] : '-'}` +
        `.${sync.ti}.${Object.keys(ignored).filter(id => /^\d+$/.test(id)).join(',') || '-'}</div>`;
      let intro = f.intro.replace(/<(div|p)>\s*FCA[12]\.[^<]*<\/\1>/g, '').replace(SYNC_ANY, '');
      // 雲端已經剛好是這一行、也沒有其他舊資料或壞掉的資料，就不用寫
      if (f.intro === intro + line) return;
      intro += line;
      if (intro.length > 65000) return;
      const body = new URLSearchParams({ _fmSubmit: 'yes', formVer: '3.0', formId: 'editUser_form', personalSite: f.site, selfIntroduction: intro, anticsrf: f.csrf });
      const res = await fetch(f.action, { method: 'POST', credentials: 'include', body, headers: { 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json' } });
      const j = await res.json();
      if (!j.ret || String(j.ret.status) !== 'true') throw new Error('save failed');
    }
    // 個人資訊頁上把那串同步資料藏起來
    function hideSyncText() {
      if (!/^\/user\/\d+\/info/.test(location.pathname)) return;
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const hits = [];
      while (w.nextNode()) if (/FCA[12]\./.test(w.currentNode.nodeValue)) hits.push(w.currentNode);
      hits.forEach(n => {
        const el = n.parentElement;
        if (el && /^FCA[12]\./.test(el.textContent.trim()) && !el.closest('textarea')) el.style.display = 'none';
        else n.nodeValue = n.nodeValue.replace(SYNC_ANY, '');
      });
    }

    // 開頁時：有快取先直接顯示；快取過期才在背景（頁面載完、空閒時）更新
    function startup() {
      let c = null;
      try { c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (e) { /* ignore */ }
      if (c && c.items) { data = c; render(); checkLate(); } else skeleton();
      if (!c || Date.now() - c.time >= CACHE_MS) whenIdle(() => refresh(true));
    }

    // 登入頁不載入
    if (!location.pathname.startsWith('/index/login')) { mountNav(); mountRecentEvent(); mountAvatar(); markHomeworkList(); mountTimetable(); mountNowCourse(); syncDarkUI(document.documentElement.hasAttribute('data-fca-dark')); startup(); hideSyncText(); whenIdle(() => syncNow().catch(() => {})); }
    else host.remove();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', main);
  else main();
})();
