import type { Schema } from 'hast-util-sanitize';
import path from 'node:path';
import rehypeKatex from 'rehype-katex';
import rehypeParse from 'rehype-parse';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified, type Plugin } from 'unified';
import { hardwareProjects, type HardwareProjectEntry } from '../data/hardware.ts';
import { hasHardwareSnapshot, loadHardwareSnapshot } from './hardware-snapshots.ts';

export type { OshwlabMetadata } from './hardware-snapshots.ts';
import type { OshwlabMetadata } from './hardware-snapshots.ts';

export type FetchLike = (input: string | URL, init?: RequestInit) => Promise<Response>;

export interface ProjectSource {
  owner: string;
  repo: string;
  branch: string;
  readmePath: string;
  readmeUrl: string;
  blobBase: string;
  rawBase: string;
  githubUrl: string;
}

export interface ResolvedHardwareProject {
  project_name: string;
  project_id: string;
  summary: string;
  thumbnail: string;
  /** Rendered description body. */
  description: string;
  oshwlab: OshwlabMetadata | null;
  /** Created comes from OSHWLab only; empty when no OSHWLab source exists. */
  createdAt: string;
  /** Later of OSHWLab publish time and GitHub pushed_at. */
  updatedAt: string;
  store?: string;
  link?: string;
  oshwlabUrl?: string;
  githubUrl?: string;
  sourceUrl: string;
  sourceKind: 'github' | 'oshwlab';
}

interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
  value?: string;
}

interface MdastNode {
  type: string;
  lang?: string | null;
  value?: string;
  children?: MdastNode[];
}

/** URL bases used to rewrite relative links in the content that supplied them. */
export interface RewriteContext {
  kind: 'github' | 'oshwlab' | 'source';
  blobBase: string;
  rawBase: string;
  directory: string;
  pageUrl: string;
}

interface ResolvedContent {
  description: string;
  image: string;
  heading: string;
  url: string;
}

const USER_AGENT = 'rambros3d-hardware-portfolio';

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function asNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function nestedValue(value: unknown, key: string): unknown {
  return value && typeof value === 'object' ? (value as Record<string, unknown>)[key] : undefined;
}

function findBalancedEnd(text: string, start: number): number {
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = start; index < text.length; index += 1) {
    const char = text[index];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === '\\') {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }
    if (char === '"') {
      inString = true;
    } else if (char === '{') {
      depth += 1;
    } else if (char === '}') {
      depth -= 1;
      if (depth === 0) {
        return index + 1;
      }
    }
  }
  return -1;
}

/** Find the opening brace of the innermost object containing an index. */
function findEnclosingObjectStart(text: string, marker: number): number {
  const stack: number[] = [];
  let inString = false;
  let escaped = false;

  for (let index = 0; index < marker; index += 1) {
    const char = text[index];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === '\\') {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }
    if (char === '"') {
      inString = true;
    } else if (char === '{') {
      stack.push(index);
    } else if (char === '}') {
      stack.pop();
    }
  }
  return stack.length > 0 ? stack[stack.length - 1] : -1;
}

/** Join the decoded Next.js RSC push chunks into one payload string. */
function extractRscChunks(html: string): string {
  const chunks: string[] = [];
  const pushPattern = /self\.__next_f\.push\(\[1,\s*("(?:\\.|[^"\\])*")\]\)/g;
  for (const match of html.matchAll(pushPattern)) {
    try {
      const decoded = JSON.parse(match[1]);
      if (typeof decoded === 'string') {
        chunks.push(decoded);
      }
    } catch {
      // Skip malformed chunks.
    }
  }
  return chunks.join('');
}

/** Read the text of a React Flight chunk reference such as `$27`. */
function extractRscText(payload: string, ref: string): string {
  const id = ref.replace(/^\$/, '');
  if (!/^\d+$/.test(id)) {
    return '';
  }
  const marker = new RegExp(`(?<![0-9])${id}:T[0-9a-f]+,`);
  const match = marker.exec(payload);
  if (!match) {
    return '';
  }
  const rest = payload.slice(match.index + match[0].length);
  const nextChunk = rest.search(/(?<![0-9])\d+:(?:T[0-9a-f]+,|null|"|\[|\{)/);
  const text = nextChunk === -1 ? rest : rest.slice(0, nextChunk);
  return text.replace(/\n$/, '');
}

function oshwlabSlug(url: string): string {
  try {
    return new URL(url).pathname.split('/').filter(Boolean).pop() ?? '';
  } catch {
    return '';
  }
}

/**
 * Read the project object from the Next.js RSC `self.__next_f.push` chunks.
 * Every field is optional because the payload is an internal page format.
 */
export function parseOshwlabPayload(html: string, url: string): OshwlabMetadata | null {
  let path: string;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || !['oshwlab.com', 'www.oshwlab.com'].includes(parsed.hostname)) {
      return null;
    }
    path = parsed.pathname.replace(/^\/+|\/+$/g, '');
  } catch {
    return null;
  }

  const payload = extractRscChunks(html);
  const slug = path.split('/').pop() ?? '';
  let slugMatch: OshwlabMetadata | null = null;

  for (const match of payload.matchAll(/"path":"((?:\\.|[^"\\])*)"/g)) {
    let candidate: string;
    try {
      candidate = JSON.parse(`"${match[1]}"`) as string;
    } catch {
      continue;
    }
    if (candidate !== path && !candidate.endsWith(`/${slug}`)) {
      continue;
    }

    const start = findEnclosingObjectStart(payload, match.index);
    const end = findBalancedEnd(payload, start);
    if (start === -1 || end === -1) {
      continue;
    }

    try {
      const data = JSON.parse(payload.slice(start, end)) as Record<string, unknown>;
      const dataPath = asText(data.path);
      if (dataPath !== path && !dataPath.endsWith(`/${slug}`)) {
        continue;
      }
      const ref = asText(data.content);
      const content = ref.startsWith('$') ? extractRscText(payload, ref) : asText(data.content);
      const metadata: OshwlabMetadata = {
        introduction: asText(data.introduction),
        createdAt: asText(data.created_at),
        updatedAt: asText(data.oshwhub_publish_at),
        savedAt: asText(data.updated_at),
        license: asText(data.license),
        thumb: asText(data.thumb),
        thumb3d: asText(data.thumb_3d),
        views: asNumber(nestedValue(nestedValue(data, 'count'), 'views')),
        competition: asText(nestedValue(data.competition, 'name')),
        contentRef: ref,
        textEditorType: asText(data.text_editor_type) || 'markdown',
        content,
        sourceUrl: url,
      };
      if (dataPath === path) {
        return metadata;
      }
      slugMatch = metadata;
    } catch {
      // Try the next occurrence of the path.
    }
  }
  return slugMatch;
}

/** Non-fatal build-time OSHWLab lookup. */
export async function fetchOshwlabMetadata(
  url: string,
  fetchImpl: FetchLike = fetch,
): Promise<OshwlabMetadata | null> {
  try {
    const response = await fetchImpl(url, { headers: { 'User-Agent': USER_AGENT } });
    if (!response.ok) {
      console.warn(`[hardware] OSHWLab metadata unavailable for ${url}: HTTP ${response.status}. Continuing without it.`);
      return null;
    }
    const metadata = parseOshwlabPayload(await response.text(), url);
    if (!metadata) {
      console.warn(`[hardware] OSHWLab metadata could not be parsed from ${url}. Continuing without it.`);
    }
    return metadata;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.warn(`[hardware] OSHWLab metadata fetch failed for ${url}: ${detail}. Continuing without it.`);
    return null;
  }
}

/** Format an ISO timestamp as a UTC date with an ordinal day, e.g. 26th Jan, 2026. */
export function formatOshwlabDate(value: string): string {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) {
    return value || 'Not published';
  }
  const day = date.getUTCDate();
  const lastTwo = day % 100;
  let suffix = 'th';
  if (lastTwo < 11 || lastTwo > 13) {
    if (day % 10 === 1) suffix = 'st';
    else if (day % 10 === 2) suffix = 'nd';
    else if (day % 10 === 3) suffix = 'rd';
  }
  const month = date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  return `${day}${suffix} ${month}, ${date.getUTCFullYear()}`;
}

/**
 * Derive GitHub coordinates from a repository URL or a README blob URL.
 * A link without `blob/<branch>/` uses `main` as the branch.
 */
export function parseProjectLink(link: string): ProjectSource {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    throw new Error(`Invalid hardware project link: ${link}`);
  }

  if (url.protocol !== 'https:' || !['github.com', 'www.github.com'].includes(url.hostname)) {
    throw new Error(`Hardware project link must be an https://github.com URL: ${link}`);
  }

  const segments = url.pathname.split('/').filter(Boolean);
  const owner = segments[0];
  const repo = (segments[1] ?? '').replace(/\.git$/, '');
  if (!owner || !repo) {
    throw new Error(`Hardware project link must contain an owner and repository: ${link}`);
  }

  const blobIndex = segments.indexOf('blob');
  const branch = blobIndex !== -1 && segments[blobIndex + 1] ? segments[blobIndex + 1] : 'main';
  const readmePath = blobIndex !== -1 ? segments.slice(blobIndex + 2).join('/') || 'README.md' : 'README.md';

  const base = `https://github.com/${owner}/${repo}`;
  const branchBase = `${base}/blob/${branch}`;
  return {
    owner,
    repo,
    branch,
    readmePath,
    readmeUrl: `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${readmePath}`,
    blobBase: branchBase,
    rawBase: `https://raw.githubusercontent.com/${owner}/${repo}/${branch}`,
    githubUrl: base,
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function walk(node: HastNode, visitor: (node: HastNode) => void): void {
  visitor(node);
  for (const child of node.children ?? []) {
    walk(child, visitor);
  }
}

/** Convert fenced Mermaid blocks to containers that the page script renders. */
const remarkMermaid: Plugin<[], MdastNode> = () => (tree) => {
  const visit = (node: MdastNode): void => {
    if (node.type === 'code' && node.lang === 'mermaid') {
      node.type = 'html';
      node.value = `<pre class="mermaid">${escapeHtml(node.value ?? '')}</pre>`;
      delete node.lang;
      return;
    }
    for (const child of node.children ?? []) {
      visit(child);
    }
  };
  visit(tree);
};

function splitUrl(value: string): { pathname: string; suffix: string } {
  const match = value.match(/^([^#?]*)([#?].*)?$/s);
  return { pathname: match?.[1] ?? value, suffix: match?.[2] ?? '' };
}

/** Resolve a relative URL against the source that supplied the content. */
function rewriteRelativeUrl(value: string, context: RewriteContext, kind: 'blob' | 'raw'): string {
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//') || /^[a-z][a-z\d+.-]*:/i.test(trimmed)) {
    return value;
  }

  if (context.kind !== 'github') {
    try {
      return new URL(trimmed, context.pageUrl).toString();
    } catch {
      return value;
    }
  }

  const { pathname, suffix } = splitUrl(trimmed);
  if (!pathname) {
    return value;
  }

  const relative = pathname.replace(/^\.\//, '');
  const resolved = pathname.startsWith('/')
    ? pathname.slice(1)
    : path.posix.normalize(path.posix.join(context.directory, relative));
  const base = kind === 'blob' ? context.blobBase : context.rawBase;
  return `${base}/${resolved}${suffix}`;
}

const rehypeRewriteUrls = (context: RewriteContext): Plugin<[], HastNode> => () => (tree) => {
  walk(tree, (node) => {
    if (!node.properties) {
      return;
    }
    if (node.tagName === 'a' && typeof node.properties.href === 'string') {
      node.properties.href = rewriteRelativeUrl(node.properties.href, context, 'blob');
    } else if (node.tagName === 'img' && typeof node.properties.src === 'string') {
      node.properties.src = rewriteRelativeUrl(node.properties.src, context, 'raw');
    }
  });
};

export function isImageOnlyParagraph(node: HastNode): boolean {
  if (node.type !== 'element' || node.tagName !== 'p') {
    return false;
  }
  const meaningful = (node.children ?? []).filter(
    (child) => child.type === 'element' || (child.type === 'text' && Boolean(child.value?.trim())),
  );
  return meaningful.length === 1 && meaningful[0].tagName === 'img';
}

/** Group runs of three or more image-only paragraphs into a gallery. */
export const rehypeGallery = (className = 'hardware-gallery'): Plugin<[], HastNode> => () => (tree) => {
  const transform = (parent: HastNode): void => {
    const children = parent.children ?? [];
    const grouped: HastNode[] = [];
    let index = 0;

    while (index < children.length) {
      if (!isImageOnlyParagraph(children[index])) {
        grouped.push(children[index]);
        index += 1;
        continue;
      }
      let end = index;
      const images: HastNode[] = [];
      while (end < children.length) {
        const node = children[end];
        if (isImageOnlyParagraph(node)) {
          images.push(node);
        } else if (!(node.type === 'text' && !node.value?.trim())) {
          break;
        }
        end += 1;
      }
      if (images.length >= 3) {
        grouped.push({
          type: 'element',
          tagName: 'div',
          properties: { className: [className] },
          children: images.map((paragraph) => {
            const image = (paragraph.children ?? []).find(
              (child) => child.type === 'element' && child.tagName === 'img',
            ) as HastNode;
            image.properties = { ...(image.properties ?? {}), loading: image.properties?.loading ?? 'lazy' };
            return {
              type: 'element',
              tagName: 'figure',
              properties: { className: [`${className}-item`] },
              children: [image],
            };
          }),
        });
      } else {
        grouped.push(...children.slice(index, end));
      }
      index = end;
    }

    parent.children = grouped;
    for (const child of grouped) {
      if (child.children) {
        transform(child);
      }
    }
  };
  transform(tree);
};

// Sanitization runs before KaTeX so the generated MathML and HTML are not stripped.
const contentSchema: Schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    pre: [['className', 'mermaid']],
    code: [['className', /^language-./, /^math-/]],
    img: [...(defaultSchema.attributes?.img ?? []), 'alt', 'title', 'width', 'height', 'loading'],
  },
};

function githubRewriteContext(source: ProjectSource): RewriteContext {
  return {
    kind: 'github',
    blobBase: source.blobBase,
    rawBase: source.rawBase,
    directory: path.posix.dirname(source.readmePath),
    pageUrl: source.githubUrl,
  };
}

function oshwlabRewriteContext(url: string): RewriteContext {
  return { kind: 'oshwlab', blobBase: url, rawBase: url, directory: '', pageUrl: url };
}

/** Rewrite relative URLs against a generic source page, such as a model URL. */
export function sourceRewriteContext(url: string): RewriteContext {
  return { kind: 'source', blobBase: url, rawBase: url, directory: '', pageUrl: url };
}

/** Convert markdown documentation to HTML with GFM, KaTeX and Mermaid containers. */
export function renderMarkdown(markdown: string, context: RewriteContext, galleryClass = 'hardware-gallery'): string {
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkMermaid)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSanitize, contentSchema)
    .use(rehypeRewriteUrls(context))
    .use(rehypeGallery(galleryClass))
    .use(rehypeKatex)
    .use(rehypeStringify);

  return String(processor.processSync(markdown));
}

/** Sanitize HTML documentation and rewrite its relative URLs. */
export function renderHtml(html: string, context: RewriteContext, galleryClass = 'hardware-gallery'): string {
  const processor = unified()
    .use(rehypeParse, { fragment: true })
    .use(rehypeSanitize, contentSchema)
    .use(rehypeRewriteUrls(context))
    .use(rehypeGallery(galleryClass))
    .use(rehypeStringify);

  return String(processor.processSync(html));
}

/** Tagline suffix of a GitHub README H1, or an empty string when absent. */
function readmeHeading(markdown: string, project_name: string): string {
  const heading = markdown.match(/^#\s+(.+?)\s*$/m)?.[1] ?? '';
  const plain = heading.replace(/[*_`]/g, '').trim();
  const prefix = new RegExp(`^${project_name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[-–—:]\\s*`, 'i');
  const suffix = plain.replace(prefix, '').trim();
  return suffix === plain ? '' : suffix;
}

function firstImage(html: string): string {
  const src = html.match(/<img\b[^>]*\bsrc="([^"]*)"/i)?.[1] ?? '';
  return src.replace(/&amp;/g, '&');
}

interface GitHubMetadata {
  description: string;
  pushedAt: string;
}

/** One repo metadata call supplies both description and pushed_at. */
export async function fetchGitHubMetadata(
  owner: string,
  repo: string,
  fetchImpl: FetchLike,
): Promise<GitHubMetadata> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': USER_AGENT,
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetchImpl(`https://api.github.com/repos/${owner}/${repo}`, { headers });
    if (!response.ok) {
      return { description: '', pushedAt: '' };
    }
    const data = (await response.json()) as { description?: string | null; pushed_at?: string | null };
    return {
      description: typeof data.description === 'string' ? data.description.trim() : '',
      pushedAt: typeof data.pushed_at === 'string' ? data.pushed_at.trim() : '',
    };
  } catch {
    // Metadata lookup is best effort; other derived values take over.
    return { description: '', pushedAt: '' };
  }
}

/** Choose the later UTC timestamp, falling back when one is absent or invalid. */
function laterIso(first: string, second: string): string {
  if (!first) return second;
  if (!second) return first;
  const firstDate = new Date(first);
  const secondDate = new Date(second);
  if (Number.isNaN(firstDate.getTime())) return second;
  if (Number.isNaN(secondDate.getTime())) return first;
  return firstDate >= secondDate ? first : second;
}

/** Fetch and resolve one project using GitHub first and OSHWLab as fallback. */
export async function resolveHardwareProject(
  entry: HardwareProjectEntry,
  fetchImpl: FetchLike = fetch,
): Promise<ResolvedHardwareProject> {
  const source = entry.link ? parseProjectLink(entry.link) : null;
  const oshwlabUrl = entry.oshwlab?.trim() || '';
  const project_id = entry.project_id ?? source?.repo ?? oshwlabSlug(oshwlabUrl) ?? entry.project_name;

  const oshwlabPromise = oshwlabUrl ? fetchOshwlabMetadata(oshwlabUrl, fetchImpl) : Promise.resolve(null);
  // With an explicit summary and no OSHWLab source or snapshot, neither
  // description nor pushed_at can affect the output, so skip the API call.
  const needsGithubMetadata = Boolean(source)
    && !(entry.summary?.trim() && !oshwlabUrl && !hasHardwareSnapshot(project_id));
  const githubMetadataPromise = needsGithubMetadata && source
    ? fetchGitHubMetadata(source.owner, source.repo, fetchImpl)
    : Promise.resolve({ description: '', pushedAt: '' });

  let content: ResolvedContent | null = null;
  let githubAttempt = 'no GitHub link configured';

  if (source) {
    githubAttempt = source.readmeUrl;
    try {
      const response = await fetchImpl(source.readmeUrl, { headers: { 'User-Agent': USER_AGENT } });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`.trim());
      }
      const markdown = await response.text();
      const description = renderMarkdown(markdown, githubRewriteContext(source));
      content = {
        description,
        image: firstImage(description),
        heading: readmeHeading(markdown, entry.project_name),
        url: source.readmeUrl,
      };
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      githubAttempt = `${source.readmeUrl} (${detail})`;
      console.warn(
        `[hardware] GitHub README unavailable for "${entry.project_name}" (${project_id}) at ${source.readmeUrl}: ${detail}. Trying OSHWLab content.`,
      );
    }
  }

  let oshwlab = await oshwlabPromise;
  if (oshwlabUrl && !oshwlab) {
    const snapshot = await loadHardwareSnapshot(project_id, oshwlabUrl);
    if (snapshot) {
      oshwlab = snapshot;
      console.warn(
        `[hardware] Using OSHWLab snapshot for "${entry.project_name}" (${project_id}); fetchedAt=${snapshot.fetchedAt}.`,
      );
    }
  }

  if (!content && oshwlab?.content) {
    const context = oshwlabRewriteContext(oshwlab.sourceUrl);
    const isHtml = oshwlab.textEditorType === 'html' || oshwlab.textEditorType === 'richText';
    const description = isHtml
      ? renderHtml(oshwlab.content, context)
      : renderMarkdown(oshwlab.content, context);
    content = { description, image: '', heading: '', url: oshwlab.sourceUrl };
  }

  if (!content) {
    const oshwlabAttempt = oshwlabUrl || 'no OSHWLab URL configured';
    throw new Error(
      `Failed to load documentation for project "${entry.project_name}" (${project_id}): GitHub source ${githubAttempt}; OSHWLab source ${oshwlabAttempt} yielded no content.`,
    );
  }

  const githubMetadata = await githubMetadataPromise;
  const summary = entry.summary?.trim()
    || githubMetadata.description
    || oshwlab?.introduction
    || content.heading
    || project_id;
  const thumbnail = entry.thumbnail?.trim() || content.image || oshwlab?.thumb || '';
  const createdAt = oshwlab?.createdAt || '';
  const updatedAt = oshwlab ? laterIso(oshwlab.updatedAt, githubMetadata.pushedAt) : '';

  return {
    project_name: entry.project_name,
    store: entry.store,
    link: entry.link,
    oshwlabUrl: oshwlabUrl || undefined,
    githubUrl: source?.githubUrl,
    sourceUrl: content.url,
    sourceKind: source && content.url === source.readmeUrl ? 'github' : 'oshwlab',
    project_id,
    summary,
    thumbnail,
    description: content.description,
    oshwlab,
    createdAt,
    updatedAt,
  };
}

/** Resolve every registered project from the single data source. */
export async function loadHardwareProjects(fetchImpl: FetchLike = fetch): Promise<ResolvedHardwareProject[]> {
  return Promise.all(hardwareProjects.map((entry) => resolveHardwareProject(entry, fetchImpl)));
}
