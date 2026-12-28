import { toPng } from 'html-to-image';

export interface PngExportResult {
  ok: boolean;
  filename: string;
  errorMessage?: string;
}

/**
 * Renders a DOM node (such as the 860px Blog Snapshot Card or Quick VS Comparison Sheet)
 * to a high-DPI PNG (2x retina) and triggers a direct browser file download.
 */
export async function exportNodeToPng(
  node: HTMLElement,
  fileBaseName: string,
): Promise<PngExportResult> {
  const safeBase = fileBaseName
    .toLowerCase()
    .replace(/[^a-z0-9가-힣_-]+/gi, '-')
    .replace(/^-+|-+$/g, '');
  const filename = `${safeBase || 'seoul-3layer-report'}.png`;

  try {
    const dataUrl = await toPng(node, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      width: node.offsetWidth,
      height: node.offsetHeight,
      style: {
        transform: 'none',
        margin: '0',
      },
    });

    const anchor = document.createElement('a');
    anchor.download = filename;
    anchor.href = dataUrl;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    return { ok: true, filename };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : '이미지 변환 중 알 수 없는 오류가 발생했습니다.';
    return {
      ok: false,
      filename,
      errorMessage: message,
    };
  }
}
