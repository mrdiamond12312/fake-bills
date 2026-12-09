import { useIntl } from '@umijs/max';
import { Button, Flex, Modal, Slider } from 'antd';
import React, { useState } from 'react';
import type { Area } from 'react-easy-crop';
import Cropper from 'react-easy-crop';

import type { TLogoCrop } from '@/components/Bills/types';

type TProps = {
  src: string;
  value?: TLogoCrop;
  onChange: (crop: TLogoCrop | undefined) => void;
  onClose: () => void;
};

/**
 * antd-img-crop's cropper (react-easy-crop + zoom / aspect sliders), but only the rectangle is
 * saved: the image URL stays as is, so the logo can be re-cropped any time.
 */
export const LogoCropModal: React.FC<TProps> = ({ src, value, onChange, onClose }) => {
  const { formatMessage } = useIntl();
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  // undefined until the image loads; then the saved crop's ratio or the image's own
  const [aspect, setAspect] = useState(value?.aspect);
  const [area, setArea] = useState<Area>();
  // the modal opens with a scale-from-0 animation; measured then, the cropper's zoom is NaN and it re-renders forever
  const [isOpened, setIsOpened] = useState(false);

  const handleSave = () => {
    if (area && aspect) onChange({ ...area, aspect });
    onClose();
  };

  return (
    <Modal
      open
      title={formatMessage({ id: 'bills.form.store.logo.crop', defaultMessage: 'Crop logo' })}
      onCancel={onClose}
      onOk={handleSave}
      afterOpenChange={setIsOpened}
      okButtonProps={{ disabled: !area }}
      footer={(_, { OkBtn, CancelBtn }) => (
        <>
          <Button
            onClick={() => {
              onChange(undefined);
              onClose();
            }}
          >
            {formatMessage({
              id: 'bills.form.store.logo.crop.reset',
              defaultMessage: 'Remove crop',
            })}
          </Button>
          <CancelBtn />
          <OkBtn />
        </>
      )}
    >
      <div style={{ position: 'relative', width: '100%', height: 320 }}>
        {isOpened ? (
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            minZoom={0.5}
            aspect={aspect ?? 1}
            // logos often need the margin cut right up to the edge, or past it
            restrictPosition={false}
            initialCroppedAreaPercentages={value}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onMediaLoaded={({ naturalWidth, naturalHeight }) =>
              setAspect((current) => current ?? naturalWidth / naturalHeight)
            }
            // percentages, so the crop still fits if the image is served at another size
            onCropComplete={(percent) => setArea(percent)}
          />
        ) : null}
      </div>
      <Flex vertical gap={4} className="mt-4">
        {formatMessage({ id: 'bills.form.store.logo.crop.zoom', defaultMessage: 'Zoom' })}
        <Slider min={0.5} max={3} step={0.01} value={zoom} onChange={setZoom} />
        {formatMessage({ id: 'bills.form.store.logo.crop.aspect', defaultMessage: 'Aspect ratio' })}
        <Slider
          min={0.25}
          max={6}
          step={0.01}
          value={aspect}
          onChange={setAspect}
          tooltip={{ formatter: (ratio) => ratio?.toFixed(2) }}
        />
      </Flex>
    </Modal>
  );
};
