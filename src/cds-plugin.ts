import cds from '@sap/cds';
import { applyPlugin } from './index';
import { LOG_NAMESPACE, PLUGIN_NAME } from './meta';

const LOG = cds.log(LOG_NAMESPACE);

// TODO(template): Choose the CAP lifecycle hook and service filter that match
// your plugin. Common options:
//
//   cds.on('loaded', (model) => { ... })    — model is loaded
//   cds.on('connect', (service) => { ... }) — a service connects
//   cds.on('serving', (service) => { ... }) — an application service is served
//   cds.once('served', () => { ... })       — every service is served
//
// Service filters:
//   service instanceof cds.ApplicationService
//   service instanceof cds.RemoteService
//   service instanceof cds.MessagingService
//   service instanceof cds.DatabaseService
cds.on('serving', (service) => {
  if (service instanceof cds.ApplicationService) {
    LOG.debug(`[${PLUGIN_NAME}] applying to ${service.name}`);
    applyPlugin(cds, service);
  }
});
