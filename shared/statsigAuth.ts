export const STATSIG_CONFIG = {
  serverKey: "secret-hL66u8w89F5kkoa8zIB6FSJtioBOt0AYZnWcEnOUMyS",
  clientKey: "client-DKg4fmMTc6KxtxY5QXIHL1zHejSIGgRsJd6kxI97ZKi",
};

export const getStatsigKey = (isServer: boolean = true): string => {
  return isServer ? STATSIG_CONFIG.serverKey : STATSIG_CONFIG.clientKey;
};
