import { STANDALONE_HTML_TEMPLATE } from '../data/appConfig';
import {
  ParsedKayBiTDocument,
  ParsedTutorial,
  ResourceLink,
  TutorialTranslationItem,
  UiScaffoldTranslation,
} from '../types/tutorial';
import {
  assessTutorialDifficulty,
  estimateReadingAndBuildingTime,
} from './tutorialHelpers';

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeSourcePunctuation(text: string): string {
  return text
    .replace(/project\?s/gi, (m) => `${m.slice(0, -2)}’s`)
    .replace(/projects\?/gi, 'projects…')
    .replace(/app\?s/gi, 'app’s')
    .replace(/\s+\?\s+/g, ' · ');
}

export function parseKayBiTappsHtml(rawHtml: string): ParsedKayBiTDocument {
  const heroCountMatch = rawHtml.match(/<span class="count">([\s\S]*?)<\/span>/);
  const heroTitleMatch = rawHtml.match(/<header class="hero">[\s\S]*?<h1>([\s\S]*?)<\/h1>/);
  const heroDescMatch = rawHtml.match(/<header class="hero">[\s\S]*?<p>([\s\S]*?)<\/p>/);
  const noteMatch = rawHtml.match(/<div class="note"><strong>([\s\S]*?)<\/strong>\s*([\s\S]*?)<\/div>/);
  const footerMatch = rawHtml.match(/<footer>([\s\S]*?)<\/footer>/);

  const articles = [...rawHtml.matchAll(/<article class="tutorial" id="([^"]+)" data-search="([^"]*)">([\s\S]*?)<\/article>/g)];

  const tutorials: ParsedTutorial[] = articles.map((match, idx) => {
    const id = match[1];
    const searchAttr = decodeHtmlEntities(match[2]);
    const body = match[3];

    const eyebrowMatch = body.match(/<div class="eyebrow">([\s\S]*?)<\/div>/);
    const eyebrowRaw = eyebrowMatch ? decodeHtmlEntities(eyebrowMatch[1].trim()) : `PROJECT ${String(idx + 1).padStart(2, '0')} · unknown`;
    const eyebrowParts = eyebrowRaw.split(/\s*[·?]\s*/);
    const projectNumber = eyebrowParts[0]?.replace(/^PROJECT\s*/i, '').trim() || String(idx + 1).padStart(2, '0');
    const folderName = eyebrowParts[1]?.trim() || id;

    const titleMatch = body.match(/<h2>([\s\S]*?)<\/h2>/);
    const title = titleMatch ? decodeHtmlEntities(titleMatch[1].trim()) : folderName;

    const capMatch = body.match(/<span>([\s\S]*?)<\/span><\/li>/);
    const capabilitiesRaw = capMatch ? decodeHtmlEntities(capMatch[1].trim()) : '';
    const capabilitiesText = normalizeSourcePunctuation(capabilitiesRaw);

    const codeBoxes = [...body.matchAll(/<div class="codebox"><div class="codehead"><span>([\s\S]*?)<\/span>[\s\S]*?<pre><code>([\s\S]*?)<\/code><\/pre><\/div>/g)];

    const installCodeBox = {
      headerLabel: codeBoxes[0]
        ? normalizeSourcePunctuation(decodeHtmlEntities(codeBoxes[0][1].trim()))
        : 'PowerShell · local development',
      code: codeBoxes[0] ? decodeHtmlEntities(codeBoxes[0][2]) : '',
    };

    const verifyCodeBox = {
      headerLabel: codeBoxes[1]
        ? normalizeSourcePunctuation(decodeHtmlEntities(codeBoxes[1][1].trim()))
        : 'PowerShell · project checks',
      code: codeBoxes[1] ? decodeHtmlEntities(codeBoxes[1][2]) : '',
    };

    const linksBlockMatch = body.match(/<div class="resource-links">([\s\S]*?)<\/div>/);
    const resourceLinks: ResourceLink[] = [];
    if (linksBlockMatch) {
      const linkMatches = [...linksBlockMatch[1].matchAll(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
      for (const lm of linkMatches) {
        resourceLinks.push({
          href: decodeHtmlEntities(lm[1]),
          label: decodeHtmlEntities(lm[2].trim()),
        });
      }
    }

    return {
      id,
      projectNumber,
      folderName,
      title,
      capabilitiesText,
      installCodeBox,
      verifyCodeBox,
      resourceLinks,
      searchBlob: `${searchAttr} ${title} ${folderName} ${capabilitiesText}`.toLowerCase(),
    };
  });

  return {
    heroTitle: heroTitleMatch ? decodeHtmlEntities(heroTitleMatch[1].trim()) : 'KayBiTapps',
    heroCountLabel: heroCountMatch ? decodeHtmlEntities(heroCountMatch[1].trim()) : `${tutorials.length} project tutorials`,
    heroDescription: heroDescMatch ? normalizeSourcePunctuation(decodeHtmlEntities(heroDescMatch[1].trim())) : '',
    noteTitle: noteMatch ? decodeHtmlEntities(noteMatch[1].trim()) : 'How to use this guide:',
    noteBody: noteMatch ? normalizeSourcePunctuation(decodeHtmlEntities(noteMatch[2].trim())) : '',
    footerText: footerMatch ? normalizeSourcePunctuation(decodeHtmlEntities(footerMatch[1].trim())) : '',
    tutorials,
  };
}

export function extractFirstCapabilityPhrase(capabilitiesText: string): string {
  const parts = capabilitiesText.split(/\s*[·?]\s*/).filter(Boolean);
  return parts[0] || capabilitiesText;
}

export function buildTranslatedStandaloneHtml(params: {
  langCode: string;
  langName: string;
  dir: 'ltr' | 'rtl';
  doc: ParsedKayBiTDocument;
  scaffold: UiScaffoldTranslation;
  translations: Record<string, TutorialTranslationItem>;
}): string {
  const { langCode, langName, dir, doc, scaffold, translations } = params;

  const tocHtml = doc.tutorials
    .map((tut) => {
      const tr = translations[tut.id];
      const title = tr?.title || tut.title;
      return `<a class="toc-link" href="#${escapeHtml(tut.id)}" data-search="${escapeHtml(
        `${title} ${tut.folderName}`.toLowerCase()
      )}">${escapeHtml(title)}</a>`;
    })
    .join('\n');

  const articlesHtml = doc.tutorials
    .map((tut) => {
      const tr = translations[tut.id];
      const title = tr?.title || tut.title;
      const capabilities = tr?.capabilitiesText || tut.capabilitiesText;
      const firstSlice = extractFirstCapabilityPhrase(capabilities);
      const { readMinutes, buildMinutes } = estimateReadingAndBuildingTime(
        [
          title,
          scaffold.leadText,
          capabilities,
          scaffold.step2Body,
          scaffold.step3Suffix,
          scaffold.step4Body,
          scaffold.copyInstallDesc,
          scaffold.copyVerifyDescPrefix,
          scaffold.copyVerifyDescSuffix,
          scaffold.tip1,
          scaffold.tip2,
          scaffold.tip3,
        ],
        [tut.installCodeBox.code, tut.verifyCodeBox.code]
      );

      const linksHtml = tut.resourceLinks
        .map(
          (lnk) =>
            `<a href="${escapeHtml(lnk.href)}" target="_blank" rel="noopener">${escapeHtml(lnk.label)}</a>`
        )
        .join('');

      const complexity = assessTutorialDifficulty(tut);
      const difficultyLabel =
        complexity.level === 'advanced'
          ? scaffold.difficultyAdvanced || 'Advanced'
          : complexity.level === 'intermediate'
          ? scaffold.difficultyIntermediate || 'Intermediate'
          : scaffold.difficultyBeginner || 'Beginner';

      const buildBadgeText =
        buildMinutes > 0
          ? ` · ${buildMinutes} ${escapeHtml(scaffold.minBuildLabel || 'min build')}`
          : '';

      return `<article class="tutorial" id="${escapeHtml(tut.id)}" data-search="${escapeHtml(
        `${title} ${tut.folderName} ${capabilities}`.toLowerCase()
      )}">
  <div class="eyebrow">${escapeHtml(scaffold.projectLabel)} ${escapeHtml(tut.projectNumber)} · ${escapeHtml(tut.folderName)} · ${escapeHtml(difficultyLabel)} · ${readMinutes} ${escapeHtml(scaffold.minReadLabel || 'min read')}${buildBadgeText}</div>
  <h2>${escapeHtml(title)}</h2>
  <p class="lead">${escapeHtml(scaffold.leadText)}</p>
  <h3>${escapeHtml(scaffold.learningPathHeading)}</h3>
  <ol class="steps">
    <li><strong>${escapeHtml(scaffold.step1Title)}</strong> ${escapeHtml(scaffold.step1Prefix)} <span>${escapeHtml(capabilities)}</span></li>
    <li><strong>${escapeHtml(scaffold.step2Title)}</strong> ${escapeHtml(scaffold.step2Body)}</li>
    <li><strong>${escapeHtml(scaffold.step3Title)}</strong> ${escapeHtml(scaffold.step3Prefix)} <em>${escapeHtml(firstSlice)}</em>${escapeHtml(scaffold.step3Suffix)}</li>
    <li><strong>${escapeHtml(scaffold.step4Title)}</strong> ${escapeHtml(scaffold.step4Body)}</li>
  </ol>
  <h3>${escapeHtml(scaffold.copyInstallHeading)}</h3>
  <p>${escapeHtml(scaffold.copyInstallDesc)}</p>
  <div class="codebox" dir="ltr"><div class="codehead"><span>${escapeHtml(scaffold.copyInstallCodeHeader)}</span><button class="copy" type="button">${escapeHtml(scaffold.copyButton)}</button></div><pre><code>${escapeHtml(tut.installCodeBox.code)}</code></pre></div>
  <h3>${escapeHtml(scaffold.copyVerifyHeading)}</h3>
  <p>${escapeHtml(scaffold.copyVerifyDescPrefix)} <code>package.json</code>${escapeHtml(scaffold.copyVerifyDescSuffix)}</p>
  <div class="codebox" dir="ltr"><div class="codehead"><span>${escapeHtml(scaffold.copyVerifyCodeHeader)}</span><button class="copy" type="button">${escapeHtml(scaffold.copyButton)}</button></div><pre><code>${escapeHtml(tut.verifyCodeBox.code)}</code></pre></div>
  <h3>${escapeHtml(scaffold.filesAndNextHeading)}</h3>
  <ul class="tips"><li>${escapeHtml(scaffold.tip1)}</li><li>${escapeHtml(scaffold.tip2)}</li><li>${escapeHtml(scaffold.tip3)}</li></ul>
  <div class="resource-links">${linksHtml}</div>
</article>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="${escapeHtml(langCode)}" dir="${dir}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(doc.heroTitle)} (${escapeHtml(langName)})</title>
<style>
${STANDALONE_HTML_TEMPLATE.css}
</style>
</head>
<body>
<header class="hero"><div>${escapeHtml(scaffold.heroCountLabel)} · ${escapeHtml(langName)}</div><h1>${escapeHtml(doc.heroTitle)}</h1><p>${escapeHtml(scaffold.heroDescription)}</p></header>
<div class="layout">
<aside class="sidebar"><h2>${escapeHtml(scaffold.sidebarHeading)}</h2><input id="search" type="search" placeholder="${escapeHtml(scaffold.searchPlaceholder)}" autocomplete="off"><nav class="toc">${tocHtml}</nav></aside>
<main class="content">
<div class="note"><strong>${escapeHtml(scaffold.noteTitle)}</strong> ${escapeHtml(scaffold.noteBody)}</div>
${articlesHtml}
</main>
</div>
<footer>${escapeHtml(scaffold.footerText)}</footer>
<script>
document.querySelectorAll('.copy').forEach(b=>b.addEventListener('click',async()=>{const t=b.closest('.codebox').querySelector('code').innerText;await navigator.clipboard.writeText(t);b.textContent='${escapeHtml(scaffold.copiedButton)}';setTimeout(()=>b.textContent='${escapeHtml(scaffold.copyButton)}',1400)}));
const s=document.getElementById('search');s.addEventListener('input',()=>{const q=s.value.trim().toLowerCase();document.querySelectorAll('.tutorial').forEach(c=>{c.hidden=q&&!c.dataset.search.includes(q)});document.querySelectorAll('.toc-link').forEach(l=>{l.hidden=q&&!l.dataset.search.includes(q)})});
</script>
</body>
</html>`;
}
