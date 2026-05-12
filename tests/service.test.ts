import {
  defineEndpoint,
  Endpoint,
  EndpointMethod,
  EndpointRequestType,
  EndpointResponseType,
  Service,
} from "@/service";

class TestService extends Service {
  static serviceUri = "/test/v1";

  call<TEndpoint extends Endpoint<any, any, any>>(authToken: string, endpoint: TEndpoint) {
    return this.request(authToken, endpoint);
  }
}

const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock as typeof fetch;
});

function mockJsonResponse(payload: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: jest.fn().mockResolvedValue(payload),
  } as unknown as Response;
}

function mockBinaryResponse(payload: ArrayBuffer, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    arrayBuffer: jest.fn().mockResolvedValue(payload),
  } as unknown as Response;
}

describe("Service", () => {
  it("builds GET URLs with data center, service URI, query params, and organization ID", async () => {
    const responsePayload = { ok: true };
    fetchMock.mockResolvedValueOnce(mockJsonResponse(responsePayload));

    const service = new TestService("org-123", "eu");
    const endpoint = defineEndpoint<typeof responsePayload, never, { page: string }>({
      method: EndpointMethod.GET,
      uri: "/resources",
      responseType: EndpointResponseType.Json,
      query: { page: "2" },
    });

    await expect(service.call("token-123", endpoint)).resolves.toEqual(responsePayload);

    expect(fetchMock).toHaveBeenCalledWith(
      "https://www.zohoapis.eu/test/v1/resources?page=2&organization_id=org-123",
      {
        method: EndpointMethod.GET,
        headers: {
          Authorization: "Zoho-oauthtoken token-123",
        },
        body: null,
      },
    );
  });

  it("replaces and encodes path parameters before sending the request", async () => {
    fetchMock.mockResolvedValueOnce(mockJsonResponse({ ok: true }));

    const service = new TestService("org-123", "eu");
    const endpoint = defineEndpoint<{ ok: boolean }, never, never>({
      method: EndpointMethod.GET,
      uri: "/resources/{resource_id}",
      responseType: EndpointResponseType.Json,
      path: { resource_id: "ABC 123/456" },
    });

    await service.call("token-123", endpoint);

    expect(fetchMock).toHaveBeenCalledWith(
      "https://www.zohoapis.eu/test/v1/resources/ABC%20123%2F456?organization_id=org-123",
      expect.any(Object),
    );
  });

  it("throws a clear error when a path parameter is missing", async () => {
    const service = new TestService("org-123", "eu");
    const endpoint = defineEndpoint<{ ok: boolean }, never, never>({
      method: EndpointMethod.GET,
      uri: "/resources/{resource_id}",
      responseType: EndpointResponseType.Json,
    });

    await expect(service.call("token-123", endpoint)).rejects.toThrow(
      "Missing path value for {resource_id}",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends JSON request bodies with the JSON content type", async () => {
    fetchMock.mockResolvedValueOnce(mockJsonResponse({ created: true }));

    const service = new TestService("org-123", "eu");
    const endpoint = defineEndpoint<{ created: boolean }, { name: string }>({
      method: EndpointMethod.POST,
      uri: "/resources",
      requestType: EndpointRequestType.Json,
      responseType: EndpointResponseType.Json,
      body: { name: "Widget" },
    });

    await service.call("token-123", endpoint);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: {
          Authorization: "Zoho-oauthtoken token-123",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: "Widget" }),
      }),
    );
  });

  it("sends form-data request bodies without setting JSON content type", async () => {
    fetchMock.mockResolvedValueOnce(mockJsonResponse({ uploaded: true }));

    const service = new TestService("org-123", "eu");
    const endpoint = defineEndpoint<{ uploaded: boolean }, { name: string }>({
      method: EndpointMethod.POST,
      uri: "/uploads",
      requestType: EndpointRequestType.FormData,
      responseType: EndpointResponseType.Json,
      body: { name: "Widget" },
    });

    await service.call("token-123", endpoint);

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];

    expect(init.headers).toEqual({
      Authorization: "Zoho-oauthtoken token-123",
    });
    expect(init.body).toBeInstanceOf(FormData);
    expect((init.body as FormData).get("name")).toBe("Widget");
  });

  it("returns ArrayBuffer responses for binary endpoints", async () => {
    const buffer = new ArrayBuffer(4);
    fetchMock.mockResolvedValueOnce(mockBinaryResponse(buffer));

    const service = new TestService("org-123", "eu");
    const endpoint = defineEndpoint<ArrayBuffer>({
      method: EndpointMethod.GET,
      uri: "/files/{file_id}",
      responseType: EndpointResponseType.Binary,
      path: { file_id: "file-1" },
    });

    await expect(service.call("token-123", endpoint)).resolves.toBe(buffer);
  });

  it("throws on non-OK responses", async () => {
    fetchMock.mockResolvedValueOnce(mockJsonResponse({ message: "Nope" }, 404));

    const service = new TestService("org-123", "eu");
    const endpoint = defineEndpoint<{ ok: boolean }>({
      method: EndpointMethod.GET,
      uri: "/resources",
      responseType: EndpointResponseType.Json,
    });

    await expect(service.call("token-123", endpoint)).rejects.toThrow(
      "Request failed with status 404",
    );
  });
});
