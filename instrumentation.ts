import type { Instrumentation } from 'next';
import { reportFailure } from './lib/report-failure.mjs';

export const onRequestError: Instrumentation.onRequestError = (_error, _request, context) => {
  reportFailure(context.routeType);
};
