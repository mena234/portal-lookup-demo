'use client';
import {
  Check,
  CheckCheck,
  CircleAlert,
  Clock3,
  Copy,
  FileJson,
  ScanLine,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from '@/components/ui/empty';
import { formatMoney, formatStatus } from '@/lib/portal/data';
import { TIMING_LABELS } from '@/lib/portal/plan';
import type { PortalLookupResult, TimingKey } from '@/lib/portal/types';

function JsonCode({ value }: { value: unknown }) {
  return (
    <pre className="json-code">
      <code>
        {JSON.stringify(value, null, 2)
          .split('\n')
          .map((line, index) => (
            <span className="code-line" key={index}>
              <span className="line-number" aria-hidden="true">
                {index + 1}
              </span>
              <span>
                {line
                  .split(
                    /("(?:[^"\\]|\\.)*"(?=\s*:)|"(?:[^"\\]|\\.)*"|\btrue\b|\bfalse\b|\b\d+\b)/g,
                  )
                  .map((piece, i) => (
                    <span
                      key={i}
                      className={
                        piece.startsWith('"')
                          ? line.indexOf(`${piece}:`) >= 0
                            ? 'json-key'
                            : 'json-string'
                          : /^(true|false|\d+)$/.test(piece)
                            ? 'json-value'
                            : ''
                      }
                    >
                      {piece}
                    </span>
                  ))}
              </span>
            </span>
          ))}
      </code>
    </pre>
  );
}
export function LookupResult({
  result,
  running,
  rawJson,
  httpStatus,
  roundtrip,
}: {
  result: PortalLookupResult | null;
  running: boolean;
  rawJson: unknown;
  httpStatus: number | null;
  roundtrip: number | null;
}) {
  const [copyState, setCopyState] = useState('Copy JSON');
  async function copy() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(rawJson, null, 2));
      setCopyState('Copied');
    } catch {
      setCopyState('Select JSON to copy');
    }
  }
  if (!result)
    return (
      <section className="panel result-empty">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ScanLine />
            </EmptyMedia>
            <EmptyTitle>
              {running
                ? 'Your lookup is in progress'
                : 'A clear result, from one request'}
            </EmptyTitle>
            <EmptyDescription>
              {running
                ? 'The result and measured latency will appear here when the API responds.'
                : 'Run a lookup above to see the account value, performance breakdown, and exact API response.'}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </section>
    );
  return (
    <div className="results-section">
      <div className="result-grid">
        <section
          className={`panel account-result ${result.success ? '' : 'failed-result'}`}
          aria-labelledby="result-heading"
        >
          <div className="panel-heading">
            <div className="heading-label">
              {result.success ? (
                <ShieldCheck size={18} />
              ) : (
                <CircleAlert size={18} />
              )}
              <h2 id="result-heading">Lookup Result</h2>
            </div>
            <span
              className={`status-badge ${result.success ? 'good' : 'danger'}`}
            >
              {result.success ? 'Lookup successful' : 'Unable to complete'}
            </span>
          </div>
          {result.success ? (
            <div className="result-body">
              <div className="result-value-row">
                <div>
                  <p className="value-label">
                    Account Value <span>USD</span>
                  </p>
                  <p className="account-value">
                    {formatMoney(result.data.account_value)}
                  </p>
                </div>
                <div className="verification-label">
                  <CheckCheck size={20} />
                  <span>{formatStatus(result.data.status)}</span>
                </div>
              </div>
              <dl className="result-details">
                <div>
                  <dt>Reference</dt>
                  <dd className="mono">{result.data.reference_id}</dd>
                </div>
                <div>
                  <dt>Portal Status</dt>
                  <dd>
                    <span
                      className={`status-dot ${result.data.portal_status === 'active' ? 'good' : 'warning'}`}
                    />
                    {formatStatus(result.data.portal_status)}
                  </dd>
                </div>
                <div>
                  <dt>Session</dt>
                  <dd>
                    {result.automation.reauthenticated ? 'Refreshed' : 'Reused'}
                  </dd>
                </div>
                <div>
                  <dt>Attempts</dt>
                  <dd>
                    {result.automation.attempts}
                    {result.automation.retries > 0 && (
                      <span className="retry-label">
                        {result.automation.retries} retry
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Reauthenticated</dt>
                  <dd>{result.automation.reauthenticated ? 'Yes' : 'No'}</dd>
                </div>
                <div>
                  <dt>Total latency</dt>
                  <dd className="mono">
                    {(result.latency_ms / 1000).toFixed(2)}s
                  </dd>
                </div>
              </dl>
              <p className="result-footnote">
                Synthetic account data · for demonstration only
              </p>
            </div>
          ) : (
            <div className="result-body">
              <h3>The portal is temporarily unavailable.</h3>
              <p>
                We tried {result.attempts} times but couldn’t complete your
                lookup. Please run the lookup again.
              </p>
              <div className="internal-alert">
                <CircleAlert size={17} />
                <div>
                  <strong>{result.operational_alert}</strong>
                  <span>
                    Internal operational hook · no notification was sent
                  </span>
                </div>
              </div>
              <p className="result-footnote">
                {result.error.code} · fault simulation consumed
              </p>
            </div>
          )}
        </section>
        <section className="panel performance-panel">
          <div className="panel-heading">
            <div className="heading-label">
              <Clock3 size={18} />
              <h2>Latency breakdown</h2>
            </div>
            <span className="meta-label">SERVER</span>
          </div>
          <div className="performance-body">
            {(Object.entries(result.timing) as [TimingKey, number][])
              .filter(([, value]) => value > 0)
              .map(([key, value]) => (
                <div className="timing-row" key={key}>
                  <div>
                    <span>{TIMING_LABELS[key]}</span>
                    <span className="mono">
                      {value.toLocaleString()} <small>ms</small>
                    </span>
                  </div>
                  <div className="timing-track">
                    <span
                      style={{
                        width: `${Math.max(2, (value / result.latency_ms) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            <div className="timing-total">
              <strong>Total</strong>
              <strong className="mono">
                {result.latency_ms.toLocaleString()} ms
              </strong>
            </div>
            <div
              className={`latency-target ${result.latency_ms < 10000 ? 'text-good' : 'text-warning'}`}
            >
              <Check size={15} />
              {result.latency_ms < 10000
                ? 'Within latency target'
                : 'Latency target exceeded'}
              <span>Target: &lt; 10s</span>
            </div>
          </div>
        </section>
      </div>
      <section className="response-panel">
        <div className="response-heading">
          <div className="heading-label">
            <FileJson size={17} />
            <h2>API response</h2>
            <span
              className={
                result.success ? 'code-status' : 'code-status code-error'
              }
            >
              {httpStatus} {result.success ? 'OK' : 'Service Unavailable'}
            </span>
          </div>
          <Button variant="ghost" className="copy-button" onClick={copy}>
            {copyState === 'Copied' ? <Check size={14} /> : <Copy size={14} />}
            {copyState}
          </Button>
        </div>
        <JsonCode value={rawJson} />
        <div className="response-footer">
          <span>Exact response body · includes server execution trace</span>
          <span>
            {roundtrip !== null &&
              `Client roundtrip: ${(roundtrip / 1000).toFixed(2)}s`}
          </span>
        </div>
      </section>
    </div>
  );
}
