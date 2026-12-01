// Network-first navigation; never persist authenticated pages, submissions, or learner data.
self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET"||request.mode!=="navigate")return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin||!(url.pathname==="/learning"||url.pathname.startsWith("/learning/")))return;
 event.respondWith(fetch(request).catch(()=>new Response(
 '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Max Learning — Offline</title><body style="background:#30243e;color:#fff0c9;font:18px system-ui;padding:32px"><h1>Max Learning</h1><p>Bạn đang offline. Kết nối mạng để mở bài mới. Dữ liệu học đã lưu trên thiết bị không bị xóa.</p><a style="color:#f7d896" href="/learning">Thử lại</a></body></html>',
 {status:503,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}})));
});
