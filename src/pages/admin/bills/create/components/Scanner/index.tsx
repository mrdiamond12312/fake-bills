import { CloseOutlined, CopyOutlined, ExportOutlined } from '@ant-design/icons';
import { useIntl } from '@umijs/max';
import { Button, Flex, message, Tag, theme, Typography } from 'antd';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { TBillCodes } from '@/components/Bills/types';

const SIZE = 132;
const PANEL_WIDTH = 240;
const GAP = 8;

type TScanResult = { kind: 'qr' | 'barcode'; value: string } | null;

type TScanner = {
  /** The element holding the rendered bill; its <img> codes are the scan targets */
  containerRef: React.RefObject<HTMLDivElement>;
  codes: TBillCodes;
  onClose: () => void;
};

/** Aim at the middle of a code, like a phone camera; works for square QRs and wide barcodes. */
const isAimedAt = (frame: DOMRect, code: DOMRect) => {
  const x = code.left + code.width / 2;
  const y = code.top + code.height / 2;
  return x > frame.left && x < frame.right && y > frame.top && y < frame.bottom;
};

/**
 * A viewfinder to drag over the preview. It "reads" a code by knowing which image is under it
 * (we drew the codes, so we know their values) instead of decoding pixels: works in every browser.
 */
export const Scanner: React.FC<TScanner> = ({ containerRef, codes, onClose }) => {
  const { formatMessage } = useIntl();
  const frameRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [position, setPosition] = useState({ x: 16, y: 16 });
  const [result, setResult] = useState<TScanResult>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [placement, setPlacement] = useState({ above: false, alignRight: false });
  const { token } = theme.useToken();
  const accent = result ? token.colorSuccess : token.colorPrimary;

  // Open the panel where it fits inside the preview area: below or above, left- or right-aligned.
  useLayoutEffect(() => {
    const frame = frameRef.current?.getBoundingClientRect();
    const area = frameRef.current?.closest('.checkerboard')?.getBoundingClientRect();
    const panelHeight = panelRef.current?.offsetHeight ?? 0;
    if (!frame || !area) return;
    const fitsBelow = frame.bottom + GAP + panelHeight <= area.bottom;
    const fitsAbove = frame.top - GAP - panelHeight >= area.top;
    setPlacement({
      above: !fitsBelow && fitsAbove,
      alignRight: frame.left + PANEL_WIDTH > area.right && frame.right - PANEL_WIDTH >= area.left,
    });
  }, [position, result]);

  const scan = useCallback(() => {
    const frame = frameRef.current?.getBoundingClientRect();
    if (!frame || !containerRef.current) return;
    const targets = [
      { kind: 'qr' as const, src: codes.qrDataUrl, value: codes.qrPayload },
      { kind: 'barcode' as const, src: codes.barcodeDataUrl, value: codes.barcodeValue },
    ];
    const images = Array.from(containerRef.current.querySelectorAll('img'));
    const hit = targets.find((target) =>
      images.some(
        (image) => image.src === target.src && isAimedAt(frame, image.getBoundingClientRect()),
      ),
    );
    setResult(hit ? { kind: hit.kind, value: hit.value } : null);
  }, [containerRef, codes]);

  // the bill re-renders (new codes) while the frame sits still: read again
  useEffect(scan, [scan]);

  const handlePointerDown = (event: React.PointerEvent) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX - position.x, y: event.clientY - position.y };
  };
  const handlePointerMove = (event: React.PointerEvent) => {
    if (!drag.current) return;
    setPosition({ x: event.clientX - drag.current.x, y: event.clientY - drag.current.y });
    scan();
  };
  const handlePointerUp = () => {
    drag.current = null;
    scan();
  };

  const isLink = result ? /^https?:\/\//.test(result.value) : false;

  return (
    <div
      className="absolute z-20"
      style={
        {
          left: position.x,
          top: position.y,
          width: SIZE,
          height: SIZE,
          // read by the .scanner-frame / .scanner-line CSS
          '--scanner-color': accent,
          '--scanner-line': token.colorError,
        } as React.CSSProperties
      }
    >
      <div
        ref={frameRef}
        role="button"
        tabIndex={0}
        aria-label={formatMessage({
          id: 'bills.scanner.frame',
          defaultMessage: 'Scanner, drag it over a code',
        })}
        className="scanner-frame relative h-full cursor-grab touch-none select-none active:cursor-grabbing"
        style={{
          borderRadius: token.borderRadiusLG,
          // 8-digit hex: the theme colour at low alpha, so the code stays visible underneath
          boxShadow: `0 0 0 2px ${accent}, ${token.boxShadowSecondary}`,
          backgroundColor: `${accent}14`,
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <div className="scanner-line" />
        <Button
          size="small"
          shape="circle"
          icon={<CloseOutlined />}
          className="absolute -right-3 -top-3"
          style={{ boxShadow: token.boxShadowSecondary }}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={onClose}
          aria-label={formatMessage({ id: 'bills.scanner.close', defaultMessage: 'Close scanner' })}
        />
      </div>
      <Flex
        ref={panelRef}
        vertical
        gap={4}
        className="absolute p-2"
        style={{
          width: PANEL_WIDTH,
          [placement.above ? 'bottom' : 'top']: SIZE + GAP,
          [placement.alignRight ? 'right' : 'left']: 0,
          background: token.colorBgElevated,
          borderRadius: token.borderRadiusLG,
          boxShadow: token.boxShadowSecondary,
        }}
      >
        {result ? (
          <>
            <Tag color="green" className="m-0 self-start">
              {result.kind === 'qr'
                ? 'QR'
                : formatMessage({ id: 'bills.scanner.barcode', defaultMessage: 'Barcode' })}
            </Tag>
            <Typography.Text
              className="text-body-3-regular break-all"
              ellipsis={{ tooltip: result.value }}
            >
              {result.value}
            </Typography.Text>
            <Flex gap={4}>
              {isLink ? (
                <Button
                  size="small"
                  type="primary"
                  icon={<ExportOutlined />}
                  href={result.value}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {formatMessage({ id: 'bills.scanner.open', defaultMessage: 'Open link' })}
                </Button>
              ) : null}
              <Button
                size="small"
                icon={<CopyOutlined />}
                onClick={async () => {
                  await navigator.clipboard.writeText(result.value);
                  message.success(
                    formatMessage({ id: 'bills.scanner.copied', defaultMessage: 'Copied' }),
                  );
                }}
              >
                {formatMessage({ id: 'bills.scanner.copy', defaultMessage: 'Copy' })}
              </Button>
            </Flex>
          </>
        ) : (
          <Typography.Text type="secondary" className="text-body-3-regular">
            {formatMessage({
              id: 'bills.scanner.hint',
              defaultMessage: 'Drag the frame over the QR or barcode',
            })}
          </Typography.Text>
        )}
      </Flex>
    </div>
  );
};
