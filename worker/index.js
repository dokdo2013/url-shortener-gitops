addEventListener("fetch", (event) => {
  event.respondWith(handleRequest(event.request));
});

async function handleRequest(request) {
  const links = require("./links.json");

  const url = new URL(request.url);
  const pathname = url.pathname.slice(1);

  // 레드팀 finding #41: 잘못된 퍼센트 인코딩(%FF 등) 경로에서 decodeURIComponent 가
  // URIError 를 던져 워커가 미처리 예외(Cloudflare error code 1101)로 크래시했다.
  // 디코딩 실패는 400 Bad Request 로 응답한다.
  let urlDecodedPathname;
  try {
    urlDecodedPathname = decodeURIComponent(pathname);
  } catch (err) {
    return new Response("Bad Request", { status: 400 });
  }
  console.log("Pathname : ", urlDecodedPathname);

  const link = links.links.find((link) =>
    link.slugs.includes(urlDecodedPathname)
  );
  console.log("Found Link : ", link);

  if (link) {
    console.log("Redirecting to : ", link.url);
    return Response.redirect(link.url, 301);
  } else {
    console.log("Link not found");
    return new Response("Link not found", { status: 404 });
  }
}
