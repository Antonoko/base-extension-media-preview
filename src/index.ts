import $ from 'jquery';
import { bitable, FieldType, type IAttachmentField, type IOpenAttachment } from '@lark-base-open/js-sdk';
import 'reset-css';
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
// import './locales/i18n'; // 开启国际化，详情请看README.md

type AlertKind = 'info' | 'success' | 'warning' | 'danger';

const PREVIEW_MIME_PREFIXES = ['audio/', 'video/', 'image/'];
const EXT_TO_MIME: Record<string, string> = {
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  flac: 'audio/flac',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  mkv: 'video/x-matroska',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  bmp: 'image/bmp',
  svg: 'image/svg+xml'
};

function setStatus(message: string, kind: AlertKind = 'info') {
  const $status = $('#status');
  if (!message) {
    $status.addClass('d-none');
    return;
  }
  $status
    .removeClass('d-none alert-info alert-success alert-warning alert-danger')
    .addClass(`alert alert-${kind}`)
    .text(message);
}

function showEmpty(show: boolean) {
  $('#empty').toggleClass('d-none', !show);
}

function clearMediaList() {
  $('#mediaList').empty();
}

function getFileExt(name: string): string | undefined {
  const i = name.lastIndexOf('.');
  if (i < 0) return undefined;
  return name.slice(i + 1).toLowerCase();
}

function isPreviewAttachment(att: IOpenAttachment): boolean {
  if (att.type && PREVIEW_MIME_PREFIXES.some(p => att.type.startsWith(p))) return true;
  const ext = getFileExt(att.name);
  if (ext && EXT_TO_MIME[ext]) return true;
  return false;
}

function guessMime(att: IOpenAttachment): string {
  if (att.type) return att.type;
  const ext = getFileExt(att.name);
  return (ext && EXT_TO_MIME[ext]) || 'application/octet-stream';
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0;
  let v = bytes;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(v >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

function formatDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '';
  const s = Math.floor(totalSeconds % 60);
  const m = Math.floor((totalSeconds / 60) % 60);
  const h = Math.floor(totalSeconds / 3600);
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  if (h > 0) return `${h}:${pad(m)}:${pad(s)}`;
  return `${m}:${pad(s)}`;
}

function renderMediaList(items: { url: string; name: string; mime: string; size?: number }[]) {
  const $list = $('#mediaList');
  clearMediaList();
  // 控制“下载全部”按钮显隐
  const $downloadAll = $('#downloadAll');
  if (items.length > 0) {
    $downloadAll.removeClass('d-none');
  } else {
    $downloadAll.addClass('d-none');
  }
  // 绑定下载全部（更新当前点击处理）
  $downloadAll.off('click').on('click', () => {
    for (const it of items) {
      const a = document.createElement('a');
      a.href = it.url;
      a.download = it.name;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      // 触发下载（部分浏览器会按下载或打开策略处理临时URL）
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  });
  for (const item of items) {
    const isAudio = item.mime.startsWith('audio/');
    const isVideo = item.mime.startsWith('video/');
    const isImage = item.mime.startsWith('image/');
    const $wrapper = $('<div class="d-flex flex-column"></div>');
    const $titleRow = $('<div class="d-flex align-items-center gap-2 mb-1"></div>');
    const $title = $(`<div class="text-truncate flex-grow-1" title="${item.name}">${item.name}</div>`);
    const $dlBtn = $(`<button type="button" class="btn btn-sm btn-outline-secondary">下载</button>`);
    $dlBtn.on('click', () => {
      const a = document.createElement('a');
      a.href = item.url;
      a.download = item.name;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
    $titleRow.append($title).append($dlBtn);
    const sizeText = item.size ? formatBytes(item.size) : '';
    const $meta = $(`<div class="text-muted small mb-1">${sizeText}</div>`);
    let $media: JQuery<HTMLElement>;
    if (isAudio) {
      $media = $(`<audio controls preload="metadata" src="${item.url}"></audio>`);
      const el = $media.get(0) as HTMLMediaElement | undefined;
      if (el) {
        el.addEventListener('loadedmetadata', () => {
          const dur = formatDuration(el.duration);
          if (dur) {
            const prefix = sizeText ? `${sizeText} · ` : '';
            $meta.text(`${prefix}${dur}`);
          }
        }, { once: true });
      }
    } else if (isVideo) {
      $media = $(`<video controls preload="metadata" src="${item.url}" style="max-width: 100%; height: auto;"></video>`);
      const el = $media.get(0) as HTMLMediaElement | undefined;
      if (el) {
        el.addEventListener('loadedmetadata', () => {
          const dur = formatDuration(el.duration);
          if (dur) {
            const prefix = sizeText ? `${sizeText} · ` : '';
            $meta.text(`${prefix}${dur}`);
          }
        }, { once: true });
      }
    } else if (isImage) {
      $media = $(`<img src="${item.url}" alt="${item.name}" />`);
    } else {
      // 回退（理论上不会到这里，因为已过滤）
      $media = $(`<a href="${item.url}" target="_blank" rel="noopener noreferrer">打开 ${item.name}</a>`);
    }
    $wrapper.append($titleRow).append($meta).append($media);
    $list.append($wrapper);
  }
}

async function handleSelectionChange() {
  try {
    setStatus('加载中…', 'info');
    showEmpty(false);
    clearMediaList();

    const selection = await bitable.base.getSelection();
    const { tableId, fieldId, recordId } = selection || {} as any;

    if (!tableId || !fieldId || !recordId) {
      setStatus('', 'info');
      showEmpty(true);
      return;
    }

    const table = await bitable.base.getTableById(tableId);
    const fieldMeta = await table.getFieldMetaById(fieldId);
    if (fieldMeta.type !== FieldType.Attachment) {
      setStatus('请选择一个附件单元格', 'warning');
      showEmpty(false);
      return;
    }

    const field = await table.getField<IAttachmentField>(fieldId);
    const attachments = await field.getValue(recordId);
    const previewAttachments = (attachments || []).filter(isPreviewAttachment);

    if (!previewAttachments.length) {
      setStatus('', 'info');
      showEmpty(true);
      return;
    }

    const tokens = previewAttachments.map(a => a.token);
    const urls = await table.getCellAttachmentUrls(tokens, fieldId, recordId);
    const items = urls.map((url, i) => ({
      url,
      name: previewAttachments[i].name,
      mime: guessMime(previewAttachments[i]),
      size: previewAttachments[i].size
    }));

    renderMediaList(items);
    setStatus('', 'info');
    showEmpty(false);
  } catch (err) {
    const msg = (err as any)?.message || String(err);
    setStatus(`加载失败：${msg}`, 'danger');
    showEmpty(false);
  }
}

$(function() {
  // 首次加载
  handleSelectionChange();
  // 监听选区变化
  bitable.base.onSelectionChange(() => {
    handleSelectionChange();
  });
  // 主题变化时可按需微调（当前不设背景色，仅保留钩子以便后续扩展）
  bitable.bridge.onThemeChange(() => {
    // no-op for now
  });
});