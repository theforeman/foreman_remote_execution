import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import {
  MultiTypeaheadSelect,
  TypeaheadSelect,
} from '@patternfly/react-templates';
import Immutable from 'seamless-immutable';
import { sprintf, translate as __ } from 'foremanReact/common/I18n';
import { DEBOUNCE_API } from '../../JobWizardConstants';

export const maxResults = 100;

const noOptionsFoundMessage = filter =>
  sprintf(__('No results found for "%s"'), filter);

export const SearchSelect = ({
  name,
  selected,
  setSelected,
  placeholderText,
  useNameSearch,
  apiKey,
  url,
  isMulti,
  setLabel,
}) => {
  const [onSearch, response] = useNameSearch(apiKey, url);
  const [typingTimeout, setTypingTimeout] = useState(null);
  const initializedRef = useRef(false);
  useEffect(() => {
    if (!initializedRef.current) {
      onSearch(selected.name || '');
      initializedRef.current = true;
    }
  }, [onSearch, selected.name]);

  const results = Immutable.asMutable(response?.results || []);
  const selectedItems = Array.isArray(selected) ? selected : [];
  const selectedIds = new Set(selectedItems.map(item => item.id));
  const options = results.map((result, index) => ({
    value: result.id ?? index,
    content: setLabel(result) ?? '',
    selected: isMulti
      ? selectedIds.has(result.id)
      : selected?.id != null && result.id === selected.id,
  }));
  const seen = new Set(options.map(option => option.value));
  if (isMulti) {
    selectedItems.forEach(item => {
      if (item?.id != null && !seen.has(item.id)) {
        options.push({
          value: item.id,
          content: setLabel(item) ?? '',
          selected: true,
        });
      }
    });
  }
  if (response.subtotal > maxResults) {
    options.unshift({
      value: '__too_many__',
      content: sprintf(
        __('You have %s results to display. Showing first %s results'),
        response.subtotal,
        maxResults
      ),
      description: __('Please refine your search.'),
      isDisabled: true,
      isAriaDisabled: true,
    });
  }

  const autoSearch = searchTerm => {
    if (typingTimeout) clearTimeout(typingTimeout);
    setTypingTimeout(setTimeout(() => onSearch(searchTerm), DEBOUNCE_API));
  };
  const toggleProps = {
    ouiaId: name,
    className: 'without_select2',
    'aria-label': `${name} toggle`,
  };
  const sharedProps = {
    ouiaId: `${name}-menu`,
    initialOptions: options,
    onInputChange: value => autoSearch(value || ''),
    placeholder: placeholderText,
    maxMenuHeight: '45vh',
    toggleProps,
    noOptionsFoundMessage,
  };

  if (isMulti) {
    return (
      <MultiTypeaheadSelect
        {...sharedProps}
        initialInputValue=""
        labelProps={{ hidden: true, style: { display: 'none' } }}
        onSelectionChange={(_event, ids) => {
          if (ids.includes('__too_many__')) {
            return;
          }
          setSelected(currentSelected => {
            const current = Array.isArray(currentSelected)
              ? currentSelected
              : [];
            const byId = new Map(current.map(item => [item.id, item]));
            results.forEach(result => {
              if (result?.id != null) {
                byId.set(result.id, result);
              }
            });
            return ids.map(id => byId.get(id)).filter(Boolean);
          });
        }}
      />
    );
  }

  return (
    <TypeaheadSelect
      {...sharedProps}
      noOptionsAvailableMessage={__('No options are available')}
      onSelect={(_event, selection) => {
        const result = results.find(item => item.id === selection);
        if (result) {
          setSelected(result);
        }
      }}
      onClearSelection={() => setSelected({})}
    />
  );
};

SearchSelect.propTypes = {
  name: PropTypes.string,
  selected: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  setSelected: PropTypes.func.isRequired,
  setLabel: PropTypes.func.isRequired,
  placeholderText: PropTypes.string,
  apiKey: PropTypes.string.isRequired,
  url: PropTypes.string,
  useNameSearch: PropTypes.func.isRequired,
  isMulti: PropTypes.bool,
};

SearchSelect.defaultProps = {
  name: 'typeahead select',
  selected: {},
  placeholderText: '',
  url: '',
  isMulti: false,
};
