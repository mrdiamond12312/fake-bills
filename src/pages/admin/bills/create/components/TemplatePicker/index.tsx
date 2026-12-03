import { CopyOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { FormattedMessage, useIntl } from '@umijs/max';
import { Button, Flex, Form, Input, Popconfirm, Select, Tag, Tooltip, Typography } from 'antd';
import React, { useState } from 'react';
import { useWatch } from 'react-hook-form';

import { getFontPreset } from '@/components/Bills/fonts';
import { BILL_TEMPLATES, getBillTemplate } from '@/components/Bills/registry';
import { BILL_FORM_KEY } from '@/pages/admin/bills/create/helpers/billFormKeys';
import {
  isTemplateCopy,
  type TTemplateCopy,
} from '@/pages/admin/bills/create/helpers/templateCopies';

type TTemplatePicker = {
  control: any;
  onChange: (templateId: string) => void;
  onResetStore: () => void;
  copies: TTemplateCopy[];
  onCopy: (name: string) => void;
  onDeleteCopy: () => void;
};

export const TemplatePicker: React.FC<TTemplatePicker> = ({
  control,
  onChange,
  onResetStore,
  copies,
  onCopy,
  onDeleteCopy,
}) => {
  const { formatMessage } = useIntl();
  const templateId = useWatch({ control, name: BILL_FORM_KEY.templateId });
  const storeName = useWatch({ control, name: `${BILL_FORM_KEY.store}.name` });
  const active = getBillTemplate(templateId);
  const [copyName, setCopyName] = useState('');
  const templateName = (template = active) =>
    formatMessage({ id: `bills.template.${template.id}.name`, defaultMessage: template.name });

  return (
    <Form.Item
      label={formatMessage({ id: 'bills.form.template.label', defaultMessage: 'Store template' })}
      className="mb-0"
    >
      <Flex gap={8}>
        <Select
          value={templateId}
          onChange={onChange}
          className="flex-1"
          size="large"
          optionLabelProp="label"
          options={[
            ...BILL_TEMPLATES.map((template) => ({
              value: template.id,
              label: templateName(template),
              description: formatMessage({
                id: `bills.template.${template.id}.description`,
                defaultMessage: template.description,
              }),
            })),
            ...copies.map((copy) => ({
              value: copy.id,
              label: copy.name,
              description: formatMessage(
                { id: 'bills.form.template.copyOf', defaultMessage: 'Copy of {name}' },
                { name: templateName(getBillTemplate(copy.id)) },
              ),
            })),
          ]}
          optionRender={({ data }) => (
            <Flex vertical>
              <Typography.Text strong>{data.label}</Typography.Text>
              <Typography.Text type="secondary" className="text-body-3-regular">
                {data.description}
              </Typography.Text>
            </Flex>
          )}
        />
        <Popconfirm
          icon={null}
          title={formatMessage({
            id: 'bills.form.template.copy.title',
            defaultMessage: 'Name the copy',
          })}
          description={
            <Input
              value={copyName}
              onChange={(event) => setCopyName(event.target.value)}
              maxLength={60}
            />
          }
          onOpenChange={(open) => open && setCopyName(`${templateName()} · ${storeName ?? ''}`)}
          okButtonProps={{ disabled: !copyName.trim() }}
          onConfirm={() => onCopy(copyName.trim())}
        >
          <Tooltip
            title={formatMessage({
              id: 'bills.form.template.copy',
              defaultMessage:
                'Save as a new template that keeps this store info and gets its own logo',
            })}
          >
            <Button size="large" icon={<CopyOutlined />} />
          </Tooltip>
        </Popconfirm>
        {isTemplateCopy(templateId) ? (
          <Popconfirm
            title={formatMessage({
              id: 'bills.form.template.deleteCopy.confirm',
              defaultMessage: 'Delete this copy and its saved logo?',
            })}
            onConfirm={onDeleteCopy}
          >
            <Button size="large" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        ) : null}
        <Tooltip
          title={formatMessage({
            id: 'bills.form.template.resetStore',
            defaultMessage: "Restore this template's default store info",
          })}
        >
          <Button size="large" icon={<ReloadOutlined />} onClick={onResetStore} />
        </Tooltip>
      </Flex>
      {active ? (
        <Flex gap={4} wrap className="mt-2">
          {isTemplateCopy(templateId) ? <Tag color="gold">{templateName()}</Tag> : null}
          <Tag color="cyan" className="whitespace-normal">
            <FormattedMessage
              id={`bills.font.${active.fontId}`}
              defaultMessage={active.printerStyle}
            />
          </Tag>
          <Tag>{getFontPreset(active.fontId).label}</Tag>
          <Tag>{`${active.paperWidth}px`}</Tag>
        </Flex>
      ) : null}
    </Form.Item>
  );
};
