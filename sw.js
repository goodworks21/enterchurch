// 앱 설치용 최소 서비스워커: 저장(캐시)하지 않고 항상 최신 내용을 불러옵니다.
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(){});
