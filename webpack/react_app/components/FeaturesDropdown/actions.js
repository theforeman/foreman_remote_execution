import { foremanUrl } from 'foremanReact/common/helpers';
import { sprintf, translate as __ } from 'foremanReact/common/I18n';
import { urlBuilder } from 'foremanReact/common/urlHelpers';
import { post } from 'foremanReact/redux/API';
import { addToast } from 'foremanReact/components/ToastsList';

export const jobInvocationIdFromResponseUrl = responseUrl => {
  const redirectUrl = 'job_invocations/new';
  if (!responseUrl || responseUrl.includes(redirectUrl)) {
    return null;
  }
  const match = responseUrl.match(/\/job_invocations\/(\d+)(?:\/|$|\?)/);
  return match ? Number(match[1]) : null;
};

export const runFeature = (hostId, feature, label, hostSearch) => dispatch => {
  const url = foremanUrl(
    hostId
      ? `/job_invocations?feature=${feature}&host_ids%5B%5D=${hostId}`
      : `/job_invocations?feature=${feature}&search=${hostSearch}`
  );
  const redirectUrl = 'job_invocations/new';

  const showInvocationSuccessMessage = response => {
    const responseUrl = response?.request?.responseURL;

    if (responseUrl?.includes(redirectUrl)) {
      dispatch(
        addToast({
          type: 'success',
          message: __('Opening job invocation form'),
          key: `${feature.toUpperCase()}-SUCCESS`,
        })
      );
      return;
    }

    const jobId = jobInvocationIdFromResponseUrl(responseUrl);
    const notice = {
      type: 'success',
      message: sprintf(__('%s job has been invoked'), label),
      key: `${feature.toUpperCase()}-SUCCESS`,
    };

    if (jobId) {
      notice.link = {
        children: __('Go to job invocations'),
        href: urlBuilder('job_invocations', '', jobId),
      };
    }

    dispatch(addToast(notice));
  };

  dispatch(
    post({
      key: feature.toUpperCase(),
      url,
      errorToast: ({ message }) => message,
      handleSuccess: response => {
        showInvocationSuccessMessage(response);
        const responseUrl = response?.request?.responseURL;
        if (responseUrl?.includes(redirectUrl)) {
          window.location.href = responseUrl;
        }
      },
    })
  );
};
