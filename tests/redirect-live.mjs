import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';

async function check(url, expected, location) {
  const response = await fetch(url, {redirect: 'manual', signal: AbortSignal.timeout(10000)});
  const target = response.headers.get('location');
  console.log(`${url} -> ${response.status} ${target ?? ''}`);
  await response.body?.cancel();
  assert.equal(response.status, expected);
  if (location) assert.equal(target, location);
  return target;
}

// Allow for edge propagation immediately after the Pages deployment.
for (let attempt = 1; attempt <= 6; attempt++) {
  try {
    for (const suffix of ['/', '/apply/?zip=02108&subid=loanservicesllc']) {
      const target = 'https://loanservicesllc.com' + suffix;
      const secureWWW = 'https://www.loanservicesllc.com' + suffix;
      const firstHop = await check('http://www.loanservicesllc.com' + suffix, 301);
      // Cloudflare can upgrade HTTP before the hostname rule runs.
      assert.ok(firstHop === target || firstHop === secureWWW, firstHop);
      await check(secureWWW, 301, target);
      await check(target, 200);
    }
    break;
  } catch (error) {
    if (attempt === 6) throw error;
    console.warn(error.message);
    await wait(10000);
  }
}
