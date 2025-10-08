const domain = 'test.xkorin.com';
const hostname = 'test.xkorin.com';
export const environment = {
  production: true,
  apiDomain: domain,
  // api: `http://${domain}/xkorin/backend/api/v2/front-office/`,
  // apiBackOffice: `http://${domain}/xkorin/backend/api/v2/back-office`,
  // apiAuth: `http://${domain}/xkorin/backend/api/v2/`,

  // proxy configuration api for backend to manage cookies
  // dont forget to remove it on angular.json
  api: `/xkorin/backend/api/v2/front-office/`,
  apiBackOffice: `/xkorin/backend/api/v2/back-office/`,
  apiAuth: `/xkorin/backend/api/v2/`,

  apiFile: `http://${domain}`,
  hostname: `http://${hostname}/`,
};
