import { DatePicker as AntdDatePicker, DatePickerProps } from 'antd';
import classNames from 'classnames';
import dayjs from 'dayjs';
import React, { Fragment } from 'react';
import { Controller } from 'react-hook-form';

import ValidateError from '@/components/Input/ValidateError';

// Zoneless so the bill prints exactly what was picked, whatever the user's or server's timezone.
const WALL_CLOCK_FORMAT = 'YYYY-MM-DDTHH:mm:ss';

/** Stores a zoneless ISO string (wall-clock) in the form, shows a dayjs picker. */
const DatePicker: React.FC<TPropsFormInput & DatePickerProps> = ({
  name,
  control,
  className,
  placeholder,
  ...restProps
}) => (
  <Controller
    name={name}
    control={control}
    render={({ field, fieldState: { error } }) => (
      <Fragment>
        <AntdDatePicker
          {...restProps}
          value={field.value ? dayjs(String(field.value).slice(0, 19)) : null}
          onChange={(value) => field.onChange(value ? value.format(WALL_CLOCK_FORMAT) : undefined)}
          placeholder={placeholder}
          status={error ? 'error' : ''}
          className={classNames('w-full', className)}
        />
        <ValidateError error={error} />
      </Fragment>
    )}
  />
);

export default DatePicker;
