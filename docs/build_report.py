from pathlib import Path
import json, re
from PIL import Image, ImageDraw, ImageFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Preformatted, Spacer, PageBreak, Table, TableStyle, Image as PdfImage, KeepTogether
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.units import inch

ROOT = Path(__file__).resolve().parents[1]
EV = ROOT / 'evidence'
OUT = ROOT / 'A4_FA23-BCS-116.pdf'
font = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 17)

def capture(name, title, lines):
    lines = [str(x).rstrip()[:103] for x in lines]
    w, h = 1120, 40 + 26 * len(lines)
    im = Image.new('RGB', (w, h), '#111827')
    d = ImageDraw.Draw(im)
    d.text((18, 9), title, font=font, fill='#7dd3fc')
    for i, line in enumerate(lines): d.text((18, 40 + i*26), line, font=font, fill='#e5e7eb')
    path = EV / (name + '.png')
    im.save(path)
    return path

before_h = (EV/'before_headers.txt').read_text(errors='replace').splitlines()
after_h = (EV/'live_after_headers.txt').read_text(errors='replace').splitlines()
before_v = (EV/'before_validation.txt').read_text(errors='replace').splitlines()
after_v = (EV/'live_after_validation.txt').read_text(errors='replace').splitlines()
before_a = json.loads((EV/'before_audit.json').read_text())
after_a = json.loads((EV/'after_audit.json').read_text())
before_r = (EV/'before_rate_limit.txt').read_text().strip().split()
after_r = (EV/'live_after_rate_limit.txt').read_text().strip().split()
images = {
 'devtools_before': EV/'devtools_headers_before.png',
 'devtools_after': EV/'devtools_headers_after.png',
 'headers_before': capture('headers_before','Before | live Assignment 3 /courses', [before_h[0]]+[x for x in before_h if x.lower().startswith(('x-powered-by:', 'strict-transport-security:', 'content-security-policy:'))]),
 'headers_after': capture('headers_after','After | https://assignment4-five-black.vercel.app/courses',[after_h[0]]+[x for x in after_h if x.lower().startswith(('content-security-policy:', 'x-content-type-options:', 'x-frame-options:', 'referrer-policy:'))]),
 'validation_before': capture('validation_before','Before | GET /api/v1/courses?department=INVALID',[before_v[0], before_v[-1][:95]]),
 'validation_after': capture('validation_after','After | live GET /api/v1/courses?department=INVALID',[after_v[0],after_v[-1][:95]]),
 'audit_before': capture('audit_before','Before | npm audit --json',[f"total {before_a['metadata']['vulnerabilities']['total']} | high {before_a['metadata']['vulnerabilities']['high']} | moderate {before_a['metadata']['vulnerabilities']['moderate']}", 'Affected packages: ' + ', '.join(before_a['vulnerabilities'])]),
 'audit_after': capture('audit_after','After | npm audit --json',[f"total {after_a['metadata']['vulnerabilities']['total']} | high {after_a['metadata']['vulnerabilities']['high']} | moderate {after_a['metadata']['vulnerabilities']['moderate']}", 'Next.js 16.5.3, updated lockfile']),
 'rate_before': capture('rate_before','Before | 22 requests to live Assignment 3 API',['Responses 1-11: '+ ' '.join(before_r[:11]),'Responses 12-22: '+ ' '.join(before_r[11:22])]),
 'rate_after': capture('rate_after','After | 22 requests to secured live API',['Responses 1-11: '+ ' '.join(after_r[:11]),'Responses 12-22: '+ ' '.join(after_r[11:22])]),
}

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='BodyX', parent=styles['BodyText'], fontName='Helvetica', fontSize=8.6, leading=11.2, spaceAfter=5))
styles.add(ParagraphStyle(name='H1X', parent=styles['Heading1'], fontSize=15, leading=18, spaceAfter=9, textColor=colors.HexColor('#17365d')))
styles.add(ParagraphStyle(name='H2X', parent=styles['Heading2'], fontSize=10.8, leading=13, spaceBefore=7, spaceAfter=4, textColor=colors.HexColor('#17365d')))
styles.add(ParagraphStyle(name='CapX', parent=styles['BodyText'], fontSize=7.1, leading=9, spaceAfter=8, textColor=colors.HexColor('#374151')))
styles.add(ParagraphStyle(name='CodeX', fontName='Courier', fontSize=6.8, leading=8.1, leftIndent=8, rightIndent=8, backColor=colors.HexColor('#f2f4f7'), spaceAfter=5))
styles.add(ParagraphStyle(name='SmallX', parent=styles['BodyText'], fontSize=7.7, leading=10, spaceAfter=4))
story=[]
def P(t, style='BodyX'): story.append(Paragraph(t, styles[style]))
def H(t, level=2): P(t, 'H1X' if level==1 else 'H2X')
def C(t): story.append(Preformatted(t.strip(), styles['CodeX']))
def page(): story.append(PageBreak())
def fig(key, caption):
    path=images[key]
    im=Image.open(path)
    width=7.0*inch
    story.append(PdfImage(str(path), width=width, height=width*im.height/im.width))
    P(caption,'CapX')
def header_evidence():
    cells=[]
    for key, caption in [
        ('devtools_before', 'Figure 1. Original live /courses response in Chrome DevTools Network. CSP and frame controls are absent.'),
        ('devtools_after', 'Figure 2. Secured live deployment response in Chrome DevTools Network. CSP includes frame-ancestors none.')
    ]:
        path=images[key]
        im=Image.open(path)
        width=3.35*inch
        cells.append([PdfImage(str(path), width=width, height=width*im.height/im.width), Paragraph(caption, styles['CapX'])])
    t=Table([[cells[0][0],cells[1][0]],[cells[0][1],cells[1][1]]],colWidths=[3.48*inch,3.48*inch])
    t.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),0),('RIGHTPADDING',(0,0),(-1,-1),4)]))
    story.append(t)
def concern(n,title,what,nextjs,bad,good,limit,refs):
    H(f'{n}. {title}')
    P('<b>What it is.</b> '+what)
    P('<b>How it appears in Next.js.</b> '+nextjs+' '+refs)
    P('<b>Vulnerable example.</b>')
    C(bad)
    P('<b>Mitigation.</b>')
    C(good)
    P('<b>What it does not stop.</b> '+limit)

# Title
story.append(Spacer(1, 1.7*inch))
P('CSC 337 · Assignment 4','H1X')
P('Security concerns in a Next.js frontend application','H1X')
P('Habib Ur Rehman<br/>FA23-BCS-116<br/>Section BCS 7A')
P('Assignment 3 application: https://cui-registration.vercel.app/<br/>Assignment 4 repository: https://github.com/idevhabib5/Advanced-web-assignment-04')
P('20 December 2026')
page()

H('Introduction',1)
P('A Next.js frontend handles untrusted browser input while rendering content on both the server and the client. Its Server Components, Client Components, Route Handlers, Server Actions, environment variables, and deployment configuration create different trust boundaries. A safe UI alone does not establish safe access to data or APIs. A student may see only a harmless course catalogue, while an endpoint behind it can still accept unexpected requests, expose more data than the interface shows, or consume server resources. These issues matter because a browser visitor can inspect downloaded JavaScript, submit requests without using the interface, and repeat those requests automatically. The framework provides useful defaults, including React output escaping and server-only environment variables, but developers must preserve those boundaries when they add raw HTML, client props, authentication, and custom HTTP handlers. This report examines nine risks, explains their Next.js mechanisms and the limits of common fixes, and records four changes to the CUI Registration application. The practical baseline was its Assignment 3 deployment; the secured copy is in the separate Assignment 4 repository. The app is a course registration demonstration with public seed data and no account system, so the practical work focuses on controls that its current behavior can genuinely demonstrate. [1–4]')
P('The analysis separates the risk itself from a single defense. For every concern, the vulnerable sample shows how the mistake can enter a Next.js project, the corrected sample shows one reasonable control, and the final note states what that control leaves exposed. This matters because a security header cannot authorize a student record, input validation cannot decide whether a user owns a resource, and a clean dependency audit cannot establish that every package is safe. The practical section follows the same approach. It keeps the original live responses as baseline evidence, records the revised implementation and tests, and uses the redeployed Assignment 4 URL for live after evidence. In particular, it does not present a simulated login as proof of session security. The outcome is a reproducible security review of the app that exists, plus technical guidance for the additional controls that would be required if private student data and real account access were added later. [1, 3]')
H('Part A · Security concerns and mitigation',1)
concern(1,'Cross-site scripting (XSS)',
'XSS occurs when attacker-controlled text becomes executable browser code. It can steal session data, alter a page, or issue requests as a user.',
'React escapes normal text rendering. Raw HTML through dangerouslySetInnerHTML, unsafe links, or third-party markup crosses that protection. [1, 2]',
'''export default function News({ html }) {
  return <article
    className="news"
    dangerouslySetInnerHTML={{ __html: html }}
  />;
}''',
'''import DOMPurify from "isomorphic-dompurify";
export default function News({ html }) {
  const clean = DOMPurify.sanitize(html);
  return <article
    dangerouslySetInnerHTML={{ __html: clean }}
  />;
}''',
'Sanitization can miss new browser behaviors or be weakened by permissive configuration. A CSP with unsafe-inline, as used by this app for Next.js hydration, is weaker than a nonce-based policy; it cannot substitute for safe output handling.','')
page()
concern(2,'Exposed secrets and environment variables',
'A secret placed in browser JavaScript is public to every visitor. API keys, signing keys, and private tokens can then be copied and abused.',
'Next.js inlines NEXT_PUBLIC_ values into client bundles. The value remains exposed even if the UI does not print it. [1]',
'''"use client";
export function Search() {
  const key = process.env.NEXT_PUBLIC_API_KEY;
  return <button onClick={() =>
    fetch(`/vendor?key=${key}`)
  }>Search</button>;
}''',
'''// app/api/search/route.ts
export async function GET() {
  const key = process.env.API_KEY;
  const r = await fetch("https://vendor.example/search", {
    headers: { Authorization: `Bearer ${key}` }
  });
  return Response.json(await r.json());
}''',
'The server endpoint can still be abused unless it validates requests, limits use, and checks access. Any already exposed key must be rotated.','')
concern(3,'Server-to-client data leakage',
'Private fields become public when passed to browser code or included in rendered output. A user may inspect serialized props even when a component hides the fields.',
'Server Components can read private data, but props passed into Client Components cross the serialization boundary. A data access layer should select only approved fields. [1]',
'''// Server Component
export default async function Page() {
  const user = await db.user.findFirst();
  return <ProfileCard
    user={user}
  />;
}''',
'''// Server Component
export default async function Page() {
  const user = await db.user.findFirst();
  const card = { name: user.name, course: user.course };
  return <ProfileCard
    user={card}
  />;
}''',
'Field selection does not control who may fetch the page. The data layer and Route Handlers still need authorization for each requester.','')
page()
concern(4,'Authentication and session handling',
'Authentication proves who is making a request. Stolen or long-lived tokens let an attacker impersonate that user.',
'Client Components can read localStorage, so XSS can read stored tokens. Server-managed sessions can use HttpOnly, Secure, SameSite cookies and an expiry. Hiding a button in a Client Component does not authorize a request. [1, 4]',
'''"use client";
function saveSession(token: string) {
  localStorage.setItem("token", token);
  document.cookie = `token=${token}`;
  return true;
}''',
'''// Route Handler after verified login
const res = Response.json({ ok: true });
res.headers.append("Set-Cookie",
  `session=${signedId}; HttpOnly; Secure; ` +
  `SameSite=Lax; Path=/; Max-Age=1800`);
return res;''',
'HttpOnly does not prevent an injected script from issuing authenticated requests. Expiry, revocation, CSRF defenses, and server-side authorization remain necessary.','')
concern(5,'Authorization in middleware, pages and APIs',
'Authorization decides whether a known requester may access a resource. A route guard can be bypassed if the actual data operation trusts it blindly.',
'Next.js middleware or Proxy can redirect users for convenience, but Route Handlers and data access must check access again. CVE-2025-29927 showed how middleware-only checks could be bypassed in affected releases. [1, 5]',
'''// middleware.ts only
export function middleware(req) {
  if (!req.cookies.has("session")) {
    return Response.redirect("/login");
  }
  return NextResponse.next();
}''',
'''// app/api/grades/route.ts
export async function GET(req: Request) {
  const user = await verifySession(req);
  if (!user) return Response.json({}, { status: 401 });
  if (!user.canReadGrades)
    return Response.json({}, { status: 403 });
  return Response.json(await gradesFor(user.id));
}''',
'A check in one handler does not protect other handlers or Server Actions. Keep Next.js patched and centralize access rules in the data layer.','')
page()
concern(6,'Cross-site request forgery (CSRF)',
'CSRF tricks a signed-in browser into submitting a state-changing request from another site. Browsers attach session cookies automatically.',
'Cookie-based Next.js sessions can be affected. Server Actions include origin checks, while SameSite cookies and anti-CSRF tokens add protection for custom endpoints. [1, 4]',
'''// Custom cookie-based endpoint
export async function POST(req: Request) {
  const user = await sessionFromCookie(req);
  const body = await req.json();
  await updateEmail(user.id, body.email);
  return Response.json({ ok: true });
}''',
'''export async function POST(req: Request) {
  const user = await sessionFromCookie(req);
  if (!user || !validCsrf(req, user))
    return Response.json({}, { status: 403 });
  const body = await req.json();
  await updateEmail(user.id, body.email);
  return Response.json({ ok: true });
}''',
'A CSRF token does not stop XSS running on the same origin. SameSite may also be insufficient for some same-site subdomain attacks.','')
concern(7,'Route Handler input and abuse controls',
'Untrusted query strings and JSON can cause invalid actions, mass assignment, or expensive repeated work. Error details may expose internals.',
'Route Handlers are public HTTP endpoints. Validate input on the server, allow only expected fields, return 400 for malformed input, and limit request rates. The CUI courses endpoint is the practical example. [1]',
'''export async function GET(req: Request) {
  const dept = new URL(req.url)
    .searchParams.get("department");
  return Response.json({
    data: courses.filter(c => !dept || c.department === dept)
  });
}''',
'''const schema = z.enum(["CS","EE","MS","HU","SE"]);
export async function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get("department");
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return Response.json(
    { error: "Invalid department" }, { status: 400 });
  return Response.json({ data: byDepartment(parsed.data) });
}''',
'Schema validation does not establish authorization or stop a valid request flood. The in-memory rate limit in Part B is per server instance and needs shared storage for stronger distributed enforcement.','')
page()
concern(8,'Security headers and clickjacking',
'Browsers use response headers to restrict content sources, framing, MIME sniffing, and referrer disclosure. Missing headers leave avoidable browser protections unused.',
'Next.js can set headers through next.config.ts. CSP frame-ancestors and X-Frame-Options prevent framing; HSTS and other headers set additional browser rules. [1, 6]',
'''const config = {
  poweredByHeader: true,
  async headers() {
    return [];
  }
};
export default config;''',
'''const config = {
  poweredByHeader: false,
  async headers() { return [{ source: "/:path*", headers: [
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Content-Security-Policy", value: csp }
  ] }]; }
};''',
'Headers cannot repair vulnerable server authorization or unsafe dependencies. This app permits inline scripts for hydration, so its CSP gives limited XSS protection; a nonce-based CSP would be stronger.','')
concern(9,'Vulnerable dependencies',
'An outdated direct or transitive package can carry a known security flaw. Malicious packages can also enter through the supply chain.',
'Next.js applications depend on many npm packages. The lockfile records resolved versions; npm audit checks known advisories. This app initially had two audit findings through Next.js and PostCSS. [3]',
'''// package.json
"dependencies": {
  "next": "15.5.29",
  "react": "19.1.0"
}
// no audit or update before deployment''',
'''npm audit --json
npm install next@16.5.3 \
  eslint-config-next@16.5.3 \
  react@latest react-dom@latest
npm run build
npm audit --json''',
'An audit only sees known advisories in its database and cannot prove that packages are benign. Major upgrades can break behavior and require build and runtime checks.','')
page()
H('Part A · Summary and OWASP mapping',1)
P('OWASP Top 10:2021 categories are used consistently. The table is a concise index to the analysis, not a substitute for the mitigation limits above. [3]')
rows=[['Concern','Attack impact','Mitigation','OWASP Top 10 category'],
['1 XSS','Script execution; session abuse','Escape output, sanitize HTML, CSP','A03 Injection'],
['2 Exposed secrets','Key theft; API misuse','Server-only variables and endpoint','A05 Security Misconfiguration'],
['3 Data leakage','Private fields disclosed','Select client-safe fields in DAL','A01 Broken Access Control'],
['4 Sessions','Account impersonation','HttpOnly Secure SameSite expiry','A07 Identification and Authentication Failures'],
['5 Authorization','Unauthorized records/actions','Check in handler and data layer','A01 Broken Access Control'],
['6 CSRF','Unwanted authenticated changes','SameSite and anti-CSRF token','A01 Broken Access Control'],
['7 Route input','Bad actions; resource exhaustion','Zod allowlist and rate limit','A03 Injection / A04 Insecure Design'],
['8 Headers','Clickjacking; browser misuse','CSP, frame-ancestors, nosniff','A05 Security Misconfiguration'],
['9 Dependencies','Known package exploit','Audit, update, lockfile review','A06 Vulnerable and Outdated Components']]
tbl=Table([[Paragraph(c,styles['SmallX']) for c in row] for row in rows],colWidths=[100,130,150,115],repeatRows=1)
tbl.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#dce9f4')),('GRID',(0,0),(-1,-1),.35,colors.HexColor('#9aa8b5')),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),6),('RIGHTPADDING',(0,0),(-1,-1),6),('TOPPADDING',(0,0),(-1,-1),8),('BOTTOMPADDING',(0,0),(-1,-1),8)]))
story.append(tbl)
page()
H('Part B · Practical evidence on CUI Registration',1)
P('Source: the confirmed local Assignment 3 app. Baseline HTTP responses came from https://cui-registration.vercel.app/. After changes were built and checked locally, the secured app was deployed to https://assignment4-five-black.vercel.app/. Figures 1 and 2 are Chrome DevTools Network screenshots from the two live deployments; Figure 2 shows a JavaScript response because the header rule applies to all paths. The saved HTTP captures also verify the /courses document response. The other figures reproduce saved command output in a readable terminal style. Raw output, screenshots, and the report builder are kept in the repository. The original app has no authentication system, so this implementation does not claim an authorization fix.')
H('1. Security headers and CSP')
P('<b>Problem and change.</b> The baseline /courses response exposed X-Powered-By and lacked CSP, nosniff, and frame controls. next.config.ts now adds CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, and HSTS, and disables X-Powered-By. The policy allows inline scripts for compatibility and is therefore a partial XSS defense.')
C('''// next.config.ts selected lines
poweredByHeader: false,
async headers() { return [{ source: "/:path*", headers: [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // CSP and other response headers are set here.
] }]; }''')
header_evidence()
H('2. Route Handler input validation')
P('<b>Problem and change.</b> The original GET endpoint accepted an arbitrary department query and returned all courses. The updated Route Handler uses a Zod allowlist for CS, EE, MS, HU, and SE and rejects unknown parameters with a consistent 400 response.')
C('''const querySchema = z.object({
  department: z.enum(["CS","EE","MS","HU","SE"]).optional()
});
if (!querySchema.safeParse(query).success)
  return NextResponse.json({ error: "Invalid query parameters" },
    { status: 400 });''')
fig('validation_before','Figure 3. Invalid department was accepted by the original live endpoint (200).')
fig('validation_after','Figure 4. The secured endpoint rejects it with 400.')
page()
H('3. Dependency audit and update')
P('<b>Problem and change.</b> The baseline npm audit reported two findings, one high and one moderate, through Next.js and PostCSS. Next.js and eslint-config-next were upgraded to 16.5.3 and React packages were updated. The lockfile changed. The production build passed and the repeat audit reported zero known findings.')
C('''npm install next@16.5.3 eslint-config-next@16.5.3 \\
  react@latest react-dom@latest
npm run build
npm audit --json''')
fig('audit_before','Figure 5. Baseline npm audit summary derived from the saved JSON output.')
fig('audit_after','Figure 6. Repeat npm audit summary after upgrading dependencies.')
H('4. Rate limiting the courses Route Handler')
P('<b>Problem and change.</b> Twenty-two requests to the original live API all returned 200. The updated handler permits 20 requests per minute per observed client address and returns 429 with Retry-After after the limit. Its in-memory buckets are per process; a shared store would be required for a reliable limit across Vercel instances.')
C('''const WINDOW_MS = 60_000, LIMIT = 20;
const current = !bucket || bucket.resetAt <= now
  ? { count: 1, resetAt: now + WINDOW_MS }
  : { count: bucket.count + 1, resetAt: bucket.resetAt };
if (current.count > LIMIT)
  return NextResponse.json({ error: "Rate limit exceeded" },
    { status: 429, headers: { "Retry-After":
      String(Math.ceil((current.resetAt - now) / 1000)) } });''')
fig('rate_before','Figure 7. Original live endpoint returned 200 for all 22 requests.')
fig('rate_after','Figure 8. Secured live endpoint returned 429 after the twentieth request.')
H('Conclusion')
P('Authorization and data leakage are the two most important risks for a Next.js application. Server-side rendering can make private data appear safe while serialized props expose it, and a route guard can give false confidence if the actual handler omits access checks. The CUI app currently serves public seed data and has no login, so those risks are analyzed in Part A rather than presented as fabricated fixes. The four implemented controls improve the real app, while their limits remain explicit. [1, 5]')
page()
H('References',1)
refs=[
'[1] Next.js, “How to think about data security in Next.js,” https://nextjs.org/docs/app/guides/data-security (accessed 20 Dec. 2026).',
'[2] React, “Common components,” https://react.dev/reference/react-dom/components/common (accessed 20 Dec. 2026).',
'[3] OWASP, “OWASP Top 10:2021,” https://top10.owasp.org/2021/ (accessed 20 Dec. 2026).',
'[4] OWASP, “Cross-Site Request Forgery Prevention Cheat Sheet,” https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html (accessed 20 Dec. 2026).',
'[5] Vercel, “Postmortem on Next.js Middleware bypass,” https://vercel.com/blog/postmortem-on-next-js-middleware-bypass (accessed 20 Dec. 2026).',
'[6] Next.js, “Content Security Policy,” https://nextjs.org/docs/app/guides/content-security-policy (accessed 20 Dec. 2026).'
]
for x in refs: P(x)

def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont('Helvetica',8)
    canvas.setFillColor(colors.HexColor('#5b6470'))
    canvas.drawRightString(7.55*inch,0.48*inch,str(doc.page))
    canvas.restoreState()

doc=SimpleDocTemplate(str(OUT), pagesize=(8.5*inch,11*inch), rightMargin=.65*inch,leftMargin=.65*inch,topMargin=.65*inch,bottomMargin=.7*inch)
doc.build(story,onFirstPage=footer,onLaterPages=footer)
print(OUT)
