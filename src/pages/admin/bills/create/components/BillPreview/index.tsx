import { Flex } from 'antd';
import React, { useRef } from 'react';

import BillRenderer from '@/components/Bills/BillRenderer';
import type { TBillCodes, TBillData, TBillTotals } from '@/components/Bills/types';
import { Scanner } from '@/pages/admin/bills/create/components/Scanner';

type TBillPreview = {
  bill: TBillData;
  totals: TBillTotals;
  codes: TBillCodes;
  paperWidth: number;
  zoom: number;
  showScanner?: boolean;
  onCloseScanner?: () => void;
};

/**
 * The exported node is rendered at 1:1; zoom is applied to an outer wrapper so
 * PNG export and the projector texture always get full resolution.
 */
export const BillPreview = React.forwardRef<HTMLDivElement, TBillPreview>(
  ({ bill, totals, codes, paperWidth, zoom, showScanner, onCloseScanner }, ref) => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    return (
      // mx-auto instead of justify-center: an overflowing centred child gets clipped on the left
      <Flex className="h-full w-full overflow-auto py-6">
        <div
          ref={wrapperRef}
          className="relative mx-auto"
          style={{ width: paperWidth * zoom, flexShrink: 0 }}
        >
          <div
            style={{ transform: `scale(${zoom})`, transformOrigin: 'top left', width: paperWidth }}
          >
            <div ref={ref} className="shadow-lg" style={{ width: paperWidth }}>
              <BillRenderer data={bill} totals={totals} codes={codes} />
            </div>
          </div>
          {/* outside the exported node, so it never shows in PNG exports or the projector */}
          {showScanner && onCloseScanner ? (
            <Scanner containerRef={wrapperRef} codes={codes} onClose={onCloseScanner} />
          ) : null}
        </div>
      </Flex>
    );
  },
);
