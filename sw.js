/* 톡톡 그림일기 — 최소·안전 Service Worker (홈 화면 앱 설치용)
 *
 * 원칙:
 *  - 캐시는 동일 출처(same-origin)의 PWA 정적 파일 3개만 다룬다:
 *    manifest.json, icon-192.png, icon-512.png
 *  - 그 3개도 네트워크 우선(network-first). 온라인이면 항상 새 파일을 받고,
 *    성공한 응답만 캐시에 덮어쓴다. 오프라인일 때만 캐시 사본을 쓴다.
 *  - index.html(문서 요청)은 가로막지 않는다 → 항상 네트워크에서 최신 화면.
 *  - pi-app-validation.txt 는 건드리지 않는다 (캐시·개입 없음).
 *  - 교차 출처 요청(Kakao SDK, Pi SDK, Pi API 등)은 전혀 관여하지 않는다.
 *  - 이 SW 는 자기 폴더(scope) 밖의 파일을 다루지 않는다.
 */
'use strict';

var CACHE_PREFIX = 'toktok-pwa-';
var CACHE_NAME = CACHE_PREFIX + 'v1';
var BASE_PATH = new URL('./', self.location.href).pathname; /* 예: /toktok-diary-pi/ */
var ASSET_PATHS = ['manifest.json', 'icon-192.png', 'icon-512.png'];

/* 같은 출처 + 이 앱 폴더 안의 요청일 때만 상대 경로를 돌려준다. */
function appRelativePath(url) {
  if (!url || url.origin !== self.location.origin) return null;
  if (url.pathname.indexOf(BASE_PATH) !== 0) return null;
  return url.pathname.slice(BASE_PATH.length);
}

function isCachedAsset(rel) {
  return ASSET_PATHS.indexOf(rel) !== -1;
}

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    try {
      var cache = await caches.open(CACHE_NAME);
      await Promise.all(ASSET_PATHS.map(async function (rel) {
        try {
          var href = new URL(rel, self.location.href).href;
          var res = await fetch(href, { cache: 'reload' });
          if (res && res.ok) await cache.put(href, res.clone());
        } catch (e) { /* 한 파일 실패해도 설치는 계속 */ }
      }));
    } catch (e) { /* 캐시를 못 열어도 SW 설치는 계속 */ }
    try { await self.skipWaiting(); } catch (e) {}
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    try {
      var keys = await caches.keys();
      await Promise.all(keys
        .filter(function (k) { return k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE_NAME; })
        .map(function (k) { return caches.delete(k); }));
    } catch (e) {}
    try { await self.clients.claim(); } catch (e) {}
  })());
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (!req || req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }

  var rel = appRelativePath(url);
  /* 문서(index.html), pi-app-validation.txt, 교차 출처(Kakao/Pi SDK 등),
     그 밖의 모든 요청은 그대로 브라우저에 맡긴다. */
  if (rel === null || !isCachedAsset(rel)) return;

  event.respondWith((async function () {
    /* 네트워크 우선: 새 아이콘/매니페스트가 있으면 즉시 반영 */
    try {
      var res = await fetch(req);
      if (res && res.ok) {
        try {
          var cache = await caches.open(CACHE_NAME);
          await cache.put(url.href, res.clone());
        } catch (e) {}
      }
      return res;
    } catch (err) {
      /* 오프라인일 때만 캐시 사본 */
      try {
        var c = await caches.open(CACHE_NAME);
        var hit = await c.match(url.href);
        if (hit) return hit;
      } catch (e) {}
      throw err;
    }
  })());
});
