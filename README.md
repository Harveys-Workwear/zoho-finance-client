# Zoho Finance Client

A TypeScript client for Zoho Finance APIs. The package currently focuses on Zoho Books and includes typed support for item endpoints.

This library is early-stage. The implemented API surface is intentionally small while endpoint contracts and response types are built out from real Zoho responses.

## Installation

```sh
npm install
```

## Requirements

- Node.js with global `fetch` support.
- A Zoho OAuth access token.
- A Zoho organization ID.
- The Zoho data center suffix for the account, such as `eu` or `com`.

The client builds API URLs from the data center value:

```ts
new ZohoFinanceClient("12345", "com");
```

This targets:

```txt
https://www.zohoapis.com
```

## Basic Usage

```ts
import ZohoFinanceClient from "@harveys-software/zoho-finance-client";

const client = new ZohoFinanceClient("12345", "com");
const authToken = process.env.ZOHO_AUTH_TOKEN!;

const items = await client.books.listItems(authToken, {
  page: "1",
  per_page: "10",
  filter_by: "Status.Active",
});

const item = await client.books.getItem(authToken, "12345");
```

OAuth tokens are passed per request. The client sends them as:

```txt
Authorization: Zoho-oauthtoken <token>
```

Every request automatically includes the configured `organization_id` query parameter.

## Implemented Features

- `ZohoFinanceClient` root client.
- `client.books` service for Zoho Books.
- OAuth bearer-style Zoho token header handling.
- Data center-aware base URLs, for example `zohoapis.com`.
- Automatic `organization_id` query parameter handling.
- URL path parameter replacement with encoding.
- JSON response parsing.
- JSON and form-data request body support in the shared service layer.
- Binary response support in the shared service layer.
- Endpoint contracts that infer return types from endpoint definitions.
- Sample-driven response type generation for unreliable API docs.

## Implemented Endpoints

### List Items

```ts
const response = await client.books.listItems(authToken, {
  page: "1",
  per_page: "10",
  search_text: "shirt",
});
```

Zoho endpoint:

```txt
GET /books/v3/items
```

Supported query fields currently include:

- `name`
- `name_startswith`
- `name_contains`
- `description`
- `description_startswith`
- `description_contains`
- `rate`
- `rate_less_than`
- `rate_less_equals`
- `rate_greater_than`
- `rate_greater_equals`
- `tax_id`
- `tax_name`
- `is_taxable`
- `tax_exemption_id`
- `account_id`
- `filter_by`
- `search_text`
- `sort_column`
- `sat_item_key_code`
- `unitkey_code`
- `page`
- `per_page`

`filter_by` is typed as:

```ts
"Status.All" | "Status.Active" | "Status.Inactive";
```

`sort_column` is typed as:

```ts
"name" | "rate" | "tax_name";
```

### Get Item

```ts
const response = await client.books.getItem(authToken, "746769000100061824");
```

Zoho endpoint:

```txt
GET /books/v3/items/{item_id}
```

The `item_id` path parameter is URL-encoded before the request is sent.

## Response Types

The currently implemented Books item methods use generated response types from sampled Zoho API responses:

- `ListItemsResponse`
- `GetItemResponse`

These types are generated into `src/books/generated/` during development. They are useful starting points, but they are sample-derived, so fields may need review as more real responses are collected.

## Development

Install dependencies:

```sh
npm install
```

Run tests:

```sh
npm test
```

Run the TypeScript checker:

```sh
npm run typecheck
```

Build the package:

```sh
npm run build
```

## Generating Response Types From API Samples

Zoho API documentation can be incomplete or inconsistent, so this project includes a sample-driven type generation workflow.

Set the required environment variables:

```sh
ZOHO_AUTH_TOKEN="..."
ZOHO_ORGANIZATION_ID="12345"
```

Optionally set the API base URL if you need a different data center:

```sh
ZOHO_API_BASE_URL="https://www.zohoapis.com"
```

Sample the configured safe `GET` endpoints:

```sh
npm run sample:endpoints
```

Sample one endpoint:

```sh
ZOHO_SAMPLE_ENDPOINT="books.getItem" npm run sample:endpoints
```

Generate TypeScript response types from saved samples:

```sh
npm run generate:response-types
```

Run both steps:

```sh
npm run types:from-api
```

Raw samples are written to `.api-samples/`, which is ignored by git because real API responses may contain business data. Generated TypeScript response models are written under `src/<service>/generated/`.

Endpoint samples are configured in `scripts/endpoint-samples.js`. Path parameters use brace placeholders:

```js
{
  id: "books.getItem",
  method: "GET",
  serviceUri: "/books/v3",
  uri: "/items/{ITEM_ID}",
  path: {
    ITEM_ID: "12345",
  },
  output: "books/get-item.json",
}
```

Only `GET` endpoints are sampled by the script. This avoids accidentally creating, updating, or deleting Zoho data during type generation. This can be extended to non-`GET` endpoints, generation for these would be recommended on a test organisation.

## Endpoint Contract Design

Internally, endpoints are defined with `defineEndpoint`. The endpoint type carries a phantom response type, which lets `Service.request` infer the returned `Promise` type from the endpoint definition.

The shared service layer separates request encoding from response parsing:

- `requestType: "json" | "form-data"` controls request body encoding.
- `responseType: "json" | "binary"` controls response parsing.

Binary endpoints are constrained to return `ArrayBuffer`. No-body endpoints do not allow a request body.

## Current Limitations

- Only Zoho Books item listing and item lookup are exposed publicly.
- Response types are generated from samples and should be reviewed as additional cases are observed.
- The client expects callers to provide a valid OAuth token; it does not refresh tokens.
- Error handling currently throws a generic error for non-OK responses with the HTTP status.
