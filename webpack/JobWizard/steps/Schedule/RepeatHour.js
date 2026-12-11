import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  FormGroup,
  Alert,
  AlertActionCloseButton,
} from '@patternfly/react-core';
import { TypeaheadSelect } from '@patternfly/react-templates';
import { translate as __ } from 'foremanReact/common/I18n';
import { MINUTES_PER_HOUR } from 'foremanReact/constants';
import { helpLabel } from '../form/FormHelpers';
import { DEFAULT_MINUTE_OPTIONS } from '../../JobWizardConstants';

export const RepeatHour = ({ repeatData, setRepeatData }) => {
  const isValidMinute = newMinute =>
    Number.isInteger(parseInt(newMinute, 10)) &&
    newMinute >= 0 &&
    newMinute < MINUTES_PER_HOUR;

  const { minute } = repeatData;
  useEffect(() => {
    if (!isValidMinute(minute)) {
      setRepeatData({ minute: 0 });
    }
  }, [minute, setRepeatData]);
  const [options, setOptions] = useState(DEFAULT_MINUTE_OPTIONS);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const minuteOptions = options.map(minuteNumber => ({
    value: `${minuteNumber}`,
    content: `${minuteNumber}`,
    selected: `${minuteNumber}` === `${minute}`,
  }));

  return (
    <FormGroup
      label={__('At minute')}
      labelHelp={helpLabel(<div>{__('range: 0-59')}</div>)}
      isRequired
    >
      <TypeaheadSelect
        key={`${minute}-${resetKey}`}
        id="repeat-on-hourly"
        ouiaId="repeat-on-hourly-menu"
        initialOptions={minuteOptions}
        isCreatable
        isCreateOptionOnTop
        createOptionMessage={newValue => `${__('Create')} "${newValue}"`}
        maxMenuHeight="300px"
        toggleWidth="125px"
        toggleProps={{
          ouiaId: 'repeat-on-hourly',
          status: isValidMinute(minute) ? undefined : 'danger',
          'aria-label': 'select minute toggle',
        }}
        onSelect={(_event, selection) => {
          if (!isValidMinute(selection)) {
            setIsAlertOpen(true);
            setResetKey(current => current + 1);
            return;
          }
          const parsed = parseInt(selection, 10);
          setOptions(prev =>
            prev.includes(parsed) ? prev : [...prev, parsed].sort()
          );
          setRepeatData({ minute: parsed });
          setIsAlertOpen(false);
        }}
      />
      {isAlertOpen && (
        <Alert
          ouiaId="repeat-on-hourly-alert"
          variant="danger"
          isInline
          title={__('Minute can only be a number between 0-59')}
          actionClose={
            <AlertActionCloseButton onClose={() => setIsAlertOpen(false)} />
          }
        />
      )}
    </FormGroup>
  );
};
RepeatHour.propTypes = {
  repeatData: PropTypes.object.isRequired,
  setRepeatData: PropTypes.func.isRequired,
};
