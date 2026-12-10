// Tell Bing (which feeds ChatGPT search and Copilot), Yandex, Seznam and Naver about every URL in the live sitemap.
// Run after a deploy is live: npm run indexnow. The key file is public/bbcd1d61215f11deb06435e184d9f9ea.txt (IndexNow's proof we own the host).
const HOST = 'www.fazeddigital.com';
const KEY = 'bbcd1d61215f11deb06435e184d9f9ea';
const idx = await (await fetch(`https://${HOST}/sitemap-index.xml`)).text();
const maps = [...idx.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const urls = [];
for (const m of maps) urls.push(...[...(await (await fetch(m)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => x[1]));
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
console.log(`[indexnow] ${urls.length} URLs → ${res.status} ${res.statusText}`);
