'use client';

import { X } from 'lucide-react';
import type { TestNode } from '@/lib/db/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/types';

export interface NodeWithLimits extends TestNode {
  limits?: {
    maxDownloadChunkBytes: number;
    maxUploadChunkBytes: number;
    maxSessionDownloadBytes: number;
    maxSessionUploadBytes: number;
    maxPhaseDurationMs: number;
  };
}

interface NodeInspectorModalProps {
  node: NodeWithLimits | null;
  open: boolean;
  onClose: () => void;
  locale: Locale;
  dict: Dictionary;
}

export function NodeInspectorModal({ node, open, onClose, locale, dict }: NodeInspectorModalProps) {
  if (!open || !node) return null;

  const healthLabel =
    node.healthStatus === 'online'
      ? dict.test.nodeHealthOnline
      : node.healthStatus === 'degraded'
        ? dict.test.nodeHealthDegraded
        : dict.test.nodeHealthOffline;

  const dlCapMb = node.limits
    ? `${Math.round(node.limits.maxSessionDownloadBytes / (1024 * 1024))} MB`
    : '120 MB';
  const ulCapMb = node.limits
    ? `${Math.round(node.limits.maxSessionUploadBytes / (1024 * 1024))} MB`
    : '60 MB';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="node-inspector-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0b0f17]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h3 id="node-inspector-title" className="text-base font-bold text-slate-900 dark:text-slate-100">
            {dict.test.nodeModalTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label={dict.test.close}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <dl className="mt-4 divide-y divide-slate-200 text-sm dark:divide-slate-800">
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500 dark:text-slate-400">{dict.test.nodeLabel}</dt>
            <dd className="font-medium text-slate-900 dark:text-slate-100">
              {locale === 'fa' ? node.nameFa : node.nameEn}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500 dark:text-slate-400">{dict.test.nodeIdLabel}</dt>
            <dd className="font-mono text-xs text-slate-800 dark:text-slate-200" dir="ltr">
              {node.id}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500 dark:text-slate-400">{dict.test.nodeEndpoint}</dt>
            <dd className="font-mono text-xs text-slate-800 dark:text-slate-200" dir="ltr">
              {node.endpointBaseUrl}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500 dark:text-slate-400">{dict.test.nodeProtocols}</dt>
            <dd className="font-mono text-xs text-slate-800 dark:text-slate-200" dir="ltr">
              {node.protocols.join(' · ')}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500 dark:text-slate-400">{dict.test.nodeRtt}</dt>
            <dd className="font-medium text-emerald-700 dark:text-emerald-400">
              {healthLabel}{' '}
              {node.lastHealthRttMs !== null && (
                <span className="font-mono text-xs" dir="ltr">
                  ({node.lastHealthRttMs} ms)
                </span>
              )}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500 dark:text-slate-400">{dict.test.nodeMaxCaps}</dt>
            <dd className="font-mono text-xs text-slate-800 dark:text-slate-200" dir="ltr">
              DL {dlCapMb} / UL {ulCapMb}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500 dark:text-slate-400">{dict.test.nodeLastChecked}</dt>
            <dd className="font-mono text-xs text-slate-600 dark:text-slate-400" dir="ltr">
              {node.lastHealthCheckAt
                ? new Date(node.lastHealthCheckAt).toLocaleString(locale === 'fa' ? 'fa-IR' : 'en-US')
                : '—'}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {dict.test.close}
          </button>
        </div>
      </div>
    </div>
  );
}
