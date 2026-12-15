import fs from 'node:fs';
import path from 'node:path';

const previewUrl = (process.env.PREVIEW_URL || '').replace(/\/$/, '');
const productionUrl = (process.env.PRODUCTION_URL || 'https://ai-atlas-website.pages.dev').replace(/\/$/, '');
const productionMode = (process.env.PRODUCTION_VERIFY_MODE || 'pre-release').toLowerCase();
const postDeployOnly = productionMode === 'post-deploy';
const summaryFile = process.env.GITHUB_STEP_SUMMARY;
const REQUIRED_STYLE_HASH = "'sha256-vv9IoKo7BSLbWcUHr3tNmfNVmm5L/9Cfn2H6LMk7/ow='";
const CANONICAL_HOST = 'https://ai-atlas-website.pages.dev';
const OBSOLETE_HOST = 'https://ai-atlas.pages.dev';
const REQUIRED_ROUTES = ['/', '/tools/', '/compare/', '/use-cases/', '/learn/', '/updates/', '/about/'];
const failures = [];
const report = {
  timestamp: new Date().toISOString(),
  expectedCommitSha: process.env.COMMIT_SHA || null,
  productionVerifyMode: productionMode,
  preview: {},
  production: {},
  failures,
};

function record(condition, message) {
  const status = condition ? 'PASS' : 'FAIL';
  (condition ? console.log : console.error)(`${status}: ${message}`);
  if (!condition) failures.push(message);
}

function info(message) {
  console.log(`INFO: ${message}`);
}

async function fetchWithTimeout(url, init = {}) {
  return fetch(url, { ...init, signal: AbortSignal.timeout(12_000) });
}

function parseDirectives(policy) {
  const result = new Map();
  for (const part of policy.split(';')) {
    const tokens = part.trim().split(/\s+/).filter(Boolean);
    if (tokens.length) result.set(tokens[0].toLowerCase(), tokens.slice(1));
  }
  return result;
}

function decodeXml(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function xmlLocs(xml, tagName) {
  const pattern = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}\\s*>`, 'gi');
  return [...xml.matchAll(pattern)]
    .map((match) => decodeXml(match[1].trim()))
    .filter(Boolean);
}

function canonicalFromHtml(html) {
  const tags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const rel = tag.match(/\brel=["']([^"']+)["']/i)?.[1] || '';
    if (!rel.toLowerCase().split(/\s+/).includes('canonical')) continue;
    return tag.match(/\bhref=["']([^"']+)["']/i)?.[1] || null;
  }
  return null;
}

function noindexInHtml(html) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  return tags.some((tag) => {
    const name = (tag.match(/\bname=["']([^"']+)["']/i)?.[1] || '').toLowerCase();
    const content = (tag.match(/\bcontent=["']([^"']+)["']/i)?.[1] || '').toLowerCase();
    return ['robots', 'googlebot'].includes(name) && content.includes('noindex');
  });
}

function isCanonicalSiteUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.origin === CANONICAL_HOST && !url.username && !url.password;
  } catch {
    return false;
  }
}

function isAllowedSitemapUrl(value, strictSiteIntegrity) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return false;
    if (strictSiteIntegrity) return url.origin === CANONICAL_HOST;
    return url.origin === CANONICAL_HOST || url.origin === OBSOLETE_HOST;
  } catch {
    return false;
  }
}

async function getText(url) {
  const response = await fetchWithTimeout(url);
  return { response, text: await response.text() };
}

async function auditOrigin(label, baseUrl, isPreview) {
  const strictSiteIntegrity = isPreview || postDeployOnly;
  const result = {
    url: baseUrl,
    status: null,
    verificationMode: isPreview ? 'preview-strict' : productionMode,
    headers: {},
    routes: [],
    sitemap: {},
    robots: {},
  };
  const { response: homeResponse, text: homeHtml } = await getText(`${baseUrl}/`);
  const headers = Object.fromEntries(homeResponse.headers.entries());
  const csp = headers['content-security-policy'] || '';
  const xRobots = headers['x-robots-tag'] || '';
  result.status = homeResponse.status;
  result.headers = {
    'content-security-policy': csp,
    'strict-transport-security': headers['strict-transport-security'] || '',
    'x-frame-options': headers['x-frame-options'] || '',
    'x-content-type-options': headers['x-content-type-options'] || '',
    'referrer-policy': headers['referrer-policy'] || '',
    'permissions-policy': headers['permissions-policy'] || '',
    'x-robots-tag': xRobots,
  };

  record(homeResponse.status === 200, `${label}: homepage returns HTTP 200`);
  const cspDirectives = parseDirectives(csp);
  const requiredDirectives = [
    ['default-src', "'self'"], ['object-src', "'none'"], ['base-uri', "'self'"],
    ['frame-ancestors', "'none'"], ['form-action', "'self'"],
  ];
  record(Boolean(csp), `${label}: CSP response header is present`);
  for (const [directive, value] of requiredDirectives) {
    record((cspDirectives.get(directive) || []).includes(value), `${label}: CSP ${directive} includes ${value}`);
  }
  const scriptSrc = cspDirectives.get('script-src') || [];
  const styleSrc = cspDirectives.get('style-src') || [];
  const fontSrc = cspDirectives.get('font-src') || [];
  const imageSrc = cspDirectives.get('img-src') || [];
  const connectSrc = cspDirectives.get('connect-src') || [];
  record(scriptSrc.some((source) => source.startsWith("'sha256-")), `${label}: script-src has SHA-256 hashes`);
  record(!scriptSrc.includes("'unsafe-inline'") && !scriptSrc.includes("'unsafe-eval'"), `${label}: script-src excludes unsafe-inline and unsafe-eval`);
  if (strictSiteIntegrity) {
    record(styleSrc.includes(REQUIRED_STYLE_HASH), `${label}: style-src includes the exact Astro hydration SHA-256`);
  } else {
    info(`${label}: exact new-release Astro style hash is deferred until the PR is deployed to Production.`);
  }
  record(!styleSrc.includes("'unsafe-inline'") && !styleSrc.includes("'unsafe-eval'"), `${label}: style-src excludes unsafe-inline and unsafe-eval`);
  if (strictSiteIntegrity) {
    record(
      styleSrc.every((source) => source === "'self'" || source.startsWith("'sha256-")),
      `${label}: style-src permits only self and required SHA-256 hashes`
    );
    record(fontSrc.length === 1 && fontSrc[0] === "'self'", `${label}: font-src is self-only`);
    record(
      imageSrc.includes("'self'") && imageSrc.includes('data:') && !imageSrc.some((source) => /^https?:/.test(source)),
      `${label}: img-src allows only self and data images`
    );
  } else {
    info(`${label}: strict style/font/image source allowlists are deferred until the new commit is deployed; pre-release baseline checks unsafe directives only.`);
  }
  record(connectSrc.includes("'self'"), `${label}: connect-src is restricted to self`);

  const hsts = (headers['strict-transport-security'] || '').toLowerCase();
  const maxAge = Number(hsts.match(/max-age=(\d+)/)?.[1] || 0);
  record(maxAge >= 31_536_000, `${label}: HSTS max-age is at least one year`);
  record(hsts.includes('includesubdomains'), `${label}: HSTS includes subdomains`);
  record((headers['x-frame-options'] || '').toUpperCase() === 'DENY', `${label}: X-Frame-Options is DENY`);
  record((headers['x-content-type-options'] || '').toLowerCase() === 'nosniff', `${label}: X-Content-Type-Options is nosniff`);
  record((headers['referrer-policy'] || '').toLowerCase() === 'strict-origin-when-cross-origin', `${label}: Referrer-Policy is strict-origin-when-cross-origin`);
  const permissions = (headers['permissions-policy'] || '').toLowerCase();
  for (const feature of ['camera=()', 'microphone=()', 'geolocation=()', 'payment=()']) {
    record(permissions.includes(feature), `${label}: Permissions-Policy disables ${feature}`);
  }

  const htmlNoindex = noindexInHtml(homeHtml);
  if (isPreview) {
    record(/noindex/i.test(xRobots) || htmlNoindex, `${label}: Preview is protected by noindex`);
  } else {
    record(!/noindex/i.test(xRobots), `${label}: Production X-Robots-Tag does not contain noindex`);
    record(!htmlNoindex, `${label}: Production HTML has no robots noindex meta`);
  }

  const robots = await getText(`${baseUrl}/robots.txt`);
  const robotsText = robots.text;
  result.robots = { status: robots.response.status, body: robotsText.trim() };
  record(robots.response.status === 200, `${label}: robots.txt returns HTTP 200`);
  record(!/^\s*Disallow:\s*\/\s*$/im.test(robotsText), `${label}: robots.txt does not block the entire site`);
  if (strictSiteIntegrity) {
    record(robotsText.includes(`${CANONICAL_HOST}/sitemap-index.xml`), `${label}: robots.txt advertises the canonical production sitemap`);
    record(!robotsText.includes(OBSOLETE_HOST), `${label}: robots.txt contains no obsolete hostname`);
  } else {
    info(`${label}: robots.txt canonical hostname will be rechecked after the new PR is deployed.`);
  }

  const sitemapIndex = await getText(`${baseUrl}/sitemap-index.xml`);
  const indexXml = sitemapIndex.text;
  const childSitemapUrls = xmlLocs(indexXml, 'loc');
  result.sitemap.indexStatus = sitemapIndex.response.status;
  result.sitemap.indexUrlCount = childSitemapUrls.length;
  record(sitemapIndex.response.status === 200, `${label}: sitemap-index.xml returns HTTP 200`);
  record(/<sitemapindex\b/i.test(indexXml) && childSitemapUrls.length > 0, `${label}: sitemap index contains sitemap loc entries`);
  if (strictSiteIntegrity) {
    record(!indexXml.includes(OBSOLETE_HOST), `${label}: sitemap index contains no obsolete hostname`);
    const badChildUrls = childSitemapUrls.filter((url) => !isCanonicalSiteUrl(url));
    record(badChildUrls.length === 0, `${label}: all child sitemap URLs use the canonical host (mismatches: ${badChildUrls.slice(0, 5).join(', ') || 'none'})`);
  } else {
    info(`${label}: sitemap host consistency will be rechecked after the new PR is deployed.`);
  }

  const allPageUrls = [];
  const sitemapFiles = [];
  for (const sitemapUrl of childSitemapUrls.slice(0, 20)) {
    let parsed;
    try { parsed = new URL(sitemapUrl); } catch { parsed = null; }
    const allowed = Boolean(parsed && isAllowedSitemapUrl(sitemapUrl, strictSiteIntegrity));
    if (strictSiteIntegrity) {
      record(allowed && isCanonicalSiteUrl(sitemapUrl), `${label}: child sitemap URL is an absolute canonical HTTPS URL`);
    } else if (!allowed) {
      info(`${label}: pre-release sitemap child URL is outside the known production hosts and will not be fetched: ${sitemapUrl}`);
    }
    if (!allowed) continue;
    // Preview sitemap indexes advertise canonical Production URLs. Fetch the
    // same path from the audited origin so Preview QA reads the Preview build,
    // not the previous Production sitemap.
    const childFetchUrl = new URL(parsed.pathname, `${baseUrl}/`).toString();
    const child = await getText(childFetchUrl);
    const locs = xmlLocs(child.text, 'loc');
    const nonCanonicalUrls = locs.filter((url) => !isCanonicalSiteUrl(url));
    const childRecord = {
      url: sitemapUrl,
      fetchedFrom: childFetchUrl,
      status: child.response.status,
      urlCount: locs.length,
      sample: locs.slice(0, 5),
      nonCanonicalUrlCount: nonCanonicalUrls.length,
      nonCanonicalUrlSamples: nonCanonicalUrls.slice(0, 5),
    };
    sitemapFiles.push(childRecord);
    record(child.response.status === 200, `${label}: child sitemap ${parsed.pathname} returns HTTP 200`);
    record(/<urlset\b/i.test(child.text) && locs.length > 0, `${label}: ${parsed.pathname} contains urlset entries`);
    if (strictSiteIntegrity) {
      record(
        nonCanonicalUrls.length === 0,
        `${label}: every URL in ${parsed.pathname} uses canonical host (mismatches: ${nonCanonicalUrls.slice(0, 5).join(', ') || 'none'})`
      );
    } else {
      info(`${label}: child sitemap canonical URLs will be rechecked after the new PR is deployed.`);
    }
    allPageUrls.push(...locs);
  }
  result.sitemap.files = sitemapFiles;
  result.sitemap.totalPageUrlCount = allPageUrls.length;
  if (strictSiteIntegrity) {
    record(allPageUrls.length > 0, `${label}: at least one page URL exists across child sitemaps`);
  } else {
    info(`${label}: sitemap URL count is recorded as a pre-release baseline; canonical consistency is deferred.`);
  }
  const sitemapPathSet = new Set(allPageUrls.map((url) => { try { return new URL(url).pathname; } catch { return ''; } }));

  for (const route of REQUIRED_ROUTES) {
    const routeResponse = await getText(`${baseUrl}${route}`);
    const canonical = canonicalFromHtml(routeResponse.text);
    const expectedCanonical = `${CANONICAL_HOST}${route}`;
    result.routes.push({ route, status: routeResponse.response.status, canonical });
    record(
      routeResponse.response.status === 200,
      `${label}: ${route} returns HTTP ${routeResponse.response.status} (final URL: ${routeResponse.response.url})`
    );
    if (strictSiteIntegrity) {
      record(canonical === expectedCanonical, `${label}: ${route} canonical is ${expectedCanonical} (got ${canonical || 'none'})`);
      record(sitemapPathSet.has(route), `${label}: ${route} appears in the sitemap`);
    } else {
      info(`${label}: canonical and sitemap membership for ${route} will be verified after the new PR is deployed.`);
    }
  }

  return result;
}

async function main() {
  if (postDeployOnly) {
    report.production = await auditOrigin('Production (post-deploy)', productionUrl, false);
  } else {
    if (!previewUrl) throw new Error('PREVIEW_URL is required; will not use a stale Preview URL.');
    report.preview = await auditOrigin('Preview', previewUrl, true);
    report.production = await auditOrigin('Production (pre-release baseline, read-only)', productionUrl, false);
  }

  fs.mkdirSync('qa-artifacts', { recursive: true });
  fs.writeFileSync(path.join('qa-artifacts', 'headers-seo-report.json'), JSON.stringify(report, null, 2));
  if (summaryFile) {
    const markdown = [
      '### Live HTTP Security Headers & SEO Audit',
      `- **Commit SHA**: ${report.expectedCommitSha || '(not supplied)'}`,
      `- **Production verify mode**: ${productionMode}`,
      `- **Preview URL**: ${previewUrl || '(not applicable)'}`,
      `- **Preview status**: ${report.preview.status ?? 'NOT RUN'}`,
      `- **Production status**: ${report.production.status ?? 'BLOCKED'}`,
      `- **Preview X-Robots-Tag**: \`${report.preview.headers?.['x-robots-tag'] || '(none)'}\``,
      `- **Production X-Robots-Tag**: \`${report.production.headers?.['x-robots-tag'] || '(none)'}\``,
      `- **Failures**: ${failures.length}`,
      ...failures.map((failure) => `  - ${failure}`),
    ].join('\n');
    fs.appendFileSync(summaryFile, `${markdown}\n`);
  }
  if (failures.length) process.exit(1);
}

main().catch((error) => {
  console.error(`::error::${error.message}`);
  process.exit(1);
});
