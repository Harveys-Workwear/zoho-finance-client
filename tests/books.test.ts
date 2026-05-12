import { ZohoBooksService } from "@/books";
import { getItemEndpoint, listItemsEndpoint } from "@/books/items";
import { EndpointMethod, EndpointResponseType } from "@/service";

const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock as typeof fetch;
});

function mockJsonResponse(payload: unknown): Response {
  return {
    ok: true,
    status: 200,
    json: jest.fn().mockResolvedValue(payload),
  } as unknown as Response;
}

describe("Books endpoints", () => {
  it("defines the list items endpoint", () => {
    expect(listItemsEndpoint).toMatchObject({
      method: EndpointMethod.GET,
      uri: "/items",
      responseType: EndpointResponseType.Json,
    });
  });

  it("defines the get item endpoint", () => {
    expect(getItemEndpoint).toMatchObject({
      method: EndpointMethod.GET,
      uri: "/items/{item_id}",
      responseType: EndpointResponseType.Json,
    });
  });

  it("lists items with query params without mutating the endpoint template", async () => {
    const responsePayload = {
      code: 0,
      message: "success",
      items: [],
      page_context: {},
    };
    fetchMock.mockResolvedValueOnce(mockJsonResponse(responsePayload));

    const service = new ZohoBooksService("org-123", "eu");

    await expect(
      service.listItems("token-123", {
        page: "1",
        per_page: "10",
        filter_by: "Status.Active",
      }),
    ).resolves.toEqual(responsePayload);

    expect(fetchMock).toHaveBeenCalledWith(
      "https://www.zohoapis.eu/books/v3/items?page=1&per_page=10&filter_by=Status.Active&organization_id=org-123",
      expect.objectContaining({
        method: EndpointMethod.GET,
      }),
    );
    expect(listItemsEndpoint.query).toBeUndefined();
  });

  it("gets an item by path parameter", async () => {
    const responsePayload = {
      code: 0,
      message: "success",
      item: { item_id: "item-123" },
    };
    fetchMock.mockResolvedValueOnce(mockJsonResponse(responsePayload));

    const service = new ZohoBooksService("org-123", "eu");

    await expect(service.getItem("token-123", "item-123")).resolves.toEqual(
      responsePayload,
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "https://www.zohoapis.eu/books/v3/items/item-123?organization_id=org-123",
      expect.objectContaining({
        method: EndpointMethod.GET,
      }),
    );
    expect(getItemEndpoint.path).toBeUndefined();
  });
});
