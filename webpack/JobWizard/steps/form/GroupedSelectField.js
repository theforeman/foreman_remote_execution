import React from 'react';
import PropTypes from 'prop-types';
import { FormGroup } from '@patternfly/react-core';
import { TypeaheadSelect } from '@patternfly/react-templates';
import { sprintf, translate as __ } from 'foremanReact/common/I18n';

const noOptionsFoundMessage = filter =>
  sprintf(__('No results found for "%s"'), filter);

export const GroupedSelectField = ({
  label,
  fieldId,
  groups,
  selected,
  setSelected,
  isDisabled,
  placeholderText,
}) => {
  const selectedName = Array.isArray(selected) ? '' : selected || '';
  const options = groups.reduce((flatOptions, group) => {
    group.options.forEach(option => {
      flatOptions.push({
        value: option.value,
        content: option.label,
        selected: option.label === selectedName || option.value === selected,
      });
    });
    return flatOptions;
  }, []);

  return (
    <FormGroup label={label} fieldId={fieldId}>
      <TypeaheadSelect
        key={selectedName}
        ouiaId={`${fieldId}-menu`}
        initialOptions={options}
        placeholder={placeholderText}
        isDisabled={isDisabled}
        maxMenuHeight="45vh"
        noOptionsFoundMessage={noOptionsFoundMessage}
        noOptionsAvailableMessage={__('No options are available')}
        toggleProps={{
          ouiaId: fieldId,
          className: 'without_select2',
          'aria-label': `${label} toggle`,
        }}
        onSelect={(_event, selection) => setSelected(selection)}
        onClearSelection={() => setSelected(null)}
      />
    </FormGroup>
  );
};

GroupedSelectField.propTypes = {
  label: PropTypes.string.isRequired,
  fieldId: PropTypes.string.isRequired,
  groups: PropTypes.array,
  selected: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.number,
    PropTypes.array,
  ]),
  setSelected: PropTypes.func.isRequired,
  isDisabled: PropTypes.bool,
  placeholderText: PropTypes.string,
};

GroupedSelectField.defaultProps = {
  groups: [],
  selected: null,
  isDisabled: false,
  placeholderText: '',
};
