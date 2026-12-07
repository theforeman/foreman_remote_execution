import React, { useState, useEffect, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';
import { TypeaheadSelect } from '@patternfly/react-templates';
import Immutable from 'seamless-immutable';
import { sprintf, translate as __ } from 'foremanReact/common/I18n';
import { useForemanSettings } from 'foremanReact/Root/Context/ForemanContext';
import { useSelector, useDispatch } from 'react-redux';
import URI from 'urijs';
import { get } from 'foremanReact/redux/API';
import { selectResponse } from '../../JobWizardSelectors';
import { DEBOUNCE_API } from '../../JobWizardConstants';

const noOptionsFoundMessage = filter =>
  sprintf(__('No results found for "%s"'), filter);

export const ResourceSelect = ({
  name,
  selected,
  setSelected,
  placeholderText,
  apiKey,
  url,
}) => {
  const { perPage } = useForemanSettings();
  const maxResults = perPage;
  const dispatch = useDispatch();
  const onSearch = useCallback(
    search => {
      const uri = new URI(url);
      dispatch(
        get({
          key: apiKey,
          url: uri.addSearch(search),
        })
      );
    },
    [dispatch, apiKey, url]
  );

  const response = useSelector(state => selectResponse(state, apiKey));
  const [typingTimeout, setTypingTimeout] = useState(null);
  const initializedRef = useRef(false);
  useEffect(() => {
    if (!initializedRef.current) {
      onSearch(selected ? { id: selected } : {});
      initializedRef.current = true;
    }
  }, [onSearch, selected]);

  const results = Immutable.asMutable(response?.results || []).slice(
    0,
    maxResults
  );
  const options = results.map((result, index) => ({
    value: result.id ?? index,
    content: result.name,
    selected: result.id === selected,
  }));
  if (response.subtotal > maxResults) {
    options.unshift({
      value: '__too_many__',
      content: sprintf(
        __('You have more results to display. Showing first %s results'),
        maxResults
      ),
      description: __('Please refine your search.'),
      isDisabled: true,
      isAriaDisabled: true,
    });
  }

  const clearSelection = () => {
    setSelected(null);
    if (typingTimeout) clearTimeout(typingTimeout);
    onSearch({});
  };
  const autoSearch = searchTerm => {
    if (typingTimeout) clearTimeout(typingTimeout);
    setTypingTimeout(
      setTimeout(() => onSearch({ name: searchTerm }), DEBOUNCE_API)
    );
  };

  return (
    <TypeaheadSelect
      key={String(selected ?? '')}
      ouiaId={`${name}-menu`}
      initialOptions={options}
      placeholder={placeholderText}
      maxMenuHeight="45vh"
      noOptionsFoundMessage={noOptionsFoundMessage}
      noOptionsAvailableMessage={__('No options are available')}
      toggleProps={{
        ouiaId: name,
        className: 'without_select2',
        'aria-label': `${name} toggle`,
      }}
      onSelect={(_event, selection) => {
        if (selection !== '__too_many__') {
          setSelected(selection);
        }
      }}
      onInputChange={value => {
        if (value) {
          autoSearch(value);
        } else {
          clearSelection();
        }
      }}
      onClearSelection={clearSelection}
    />
  );
};

ResourceSelect.propTypes = {
  name: PropTypes.string,
  selected: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  setSelected: PropTypes.func.isRequired,
  placeholderText: PropTypes.string,
  apiKey: PropTypes.string.isRequired,
  url: PropTypes.string,
};

ResourceSelect.defaultProps = {
  name: 'typeahead select',
  selected: '',
  placeholderText: '',
  url: '',
};
