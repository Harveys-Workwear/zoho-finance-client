const EndpointMethod = Object.freeze({
  GET: "GET",
});

const endpointSamples = [
  {
    id: "books.listItems",
    method: EndpointMethod.GET,
    serviceUri: "/books/v3",
    uri: "/items",
    query: {
      page: "1",
      per_page: "1",
    },
    output: "books/list-items.json",
  },
  {
    id: "books.getItem",
    method: EndpointMethod.GET,
    serviceUri: "/books/v3",
    uri: "/items/{ITEM_ID}",
    path: {
      ITEM_ID: "12345",
    },
    output: "books/get-item.json",
  },
];

module.exports = { endpointSamples };
