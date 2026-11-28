import type cds from '@sap/cds';

export type CdsRuntime = typeof cds;
export type CdsService = cds.Service;
export type CdsRequest = cds.Request;
export type CdsLogger = ReturnType<typeof cds.log>;
