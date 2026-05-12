const API_BASE_URL = "https://www.zohoapis.";

function getApiBaseUrl(dataCenter: string): string {
  return `${API_BASE_URL}${dataCenter}`;
}

export { getApiBaseUrl };
