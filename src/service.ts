import { getApiBaseUrl } from "@/lib";

declare const responseType: unique symbol;

type EndpointPath = Record<string, string>;
type EndpointQuery = Record<string, string>;
type EndpointBody = Record<string, any>;

interface EndpointBase<TResponse, TQuery extends EndpointQuery> {
  method: EndpointMethod;
  uri: string;
  path?: EndpointPath | undefined;
  query?: TQuery | undefined;

  readonly [responseType]?: TResponse;
}

type JsonEndpoint<
  TResponse,
  TBody extends EndpointBody = EndpointBody,
  TQuery extends EndpointQuery = EndpointQuery,
> =
  | JsonResponseEndpoint<TResponse, TBody, TQuery>
  | JsonNoBodyEndpoint<TResponse, TQuery>;

type BinaryEndpoint<
  TBody extends EndpointBody = EndpointBody,
  TQuery extends EndpointQuery = EndpointQuery,
> = BinaryResponseEndpoint<TBody, TQuery> | BinaryNoBodyEndpoint<TQuery>;

type AnyEndpoint =
  | JsonEndpoint<any, EndpointBody, EndpointQuery>
  | BinaryEndpoint<EndpointBody, EndpointQuery>;

export enum EndpointMethod {
  GET = "GET",
  POST = "POST",
  PUT = "PUT",
  DELETE = "DELETE",
}

export enum EndpointRequestType {
  Json = "json",
  FormData = "form-data",
}

export enum EndpointResponseType {
  Json = "json",
  Binary = "binary",
}

export interface JsonResponseEndpoint<
  TResponse,
  TBody extends EndpointBody = EndpointBody,
  TQuery extends EndpointQuery = EndpointQuery,
> extends EndpointBase<TResponse, TQuery> {
  requestType: EndpointRequestType;
  responseType: EndpointResponseType.Json;
  body: TBody;
}

export interface JsonNoBodyEndpoint<
  TResponse,
  TQuery extends EndpointQuery = EndpointQuery,
> extends EndpointBase<TResponse, TQuery> {
  requestType?: never;
  responseType: EndpointResponseType.Json;
  body?: never;
}

export interface BinaryResponseEndpoint<
  TBody extends EndpointBody = EndpointBody,
  TQuery extends EndpointQuery = EndpointQuery,
> extends EndpointBase<ArrayBuffer, TQuery> {
  requestType: EndpointRequestType;
  responseType: EndpointResponseType.Binary;
  body: TBody;
}

export interface BinaryNoBodyEndpoint<
  TQuery extends EndpointQuery = EndpointQuery,
> extends EndpointBase<ArrayBuffer, TQuery> {
  requestType?: never;
  responseType: EndpointResponseType.Binary;
  body?: never;
}

export type Endpoint<
  TResponse,
  TBody extends EndpointBody = EndpointBody,
  TQuery extends EndpointQuery = EndpointQuery,
> = TResponse extends ArrayBuffer
  ? JsonEndpoint<TResponse, TBody, TQuery> | BinaryEndpoint<TBody, TQuery>
  : JsonEndpoint<TResponse, TBody, TQuery>;

export type EndpointResponse<TEndpoint> = TEndpoint extends {
  readonly [responseType]?: infer TResponse;
}
  ? TResponse
  : never;

export function defineEndpoint<
  TResponse,
  TBody extends EndpointBody = EndpointBody,
  TQuery extends EndpointQuery = EndpointQuery,
>(
  endpoint: Endpoint<TResponse, TBody, TQuery>,
): Endpoint<TResponse, TBody, TQuery> {
  return endpoint;
}

export abstract class Service {
  static serviceUri: string;

  constructor(
    protected organisationId: string,
    protected dataCenter: string,
  ) {}

  protected async request<TEndpoint extends AnyEndpoint>(
    authToken: string,
    endpoint: TEndpoint,
  ): Promise<EndpointResponse<TEndpoint>> {
    const url = this.buildUrl(endpoint);
    const headers: Record<string, string> = {
      Authorization: `Zoho-oauthtoken ${authToken}`,
    };

    let body: string | FormData | null = null;
    if (endpoint.body) {
      if (endpoint.requestType === EndpointRequestType.Json) {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(endpoint.body);
      } else if (endpoint.requestType === EndpointRequestType.FormData) {
        body = new FormData();
        for (const [key, value] of Object.entries(endpoint.body)) {
          body.append(key, value);
        }
      }
    }

    const response = await fetch(url, {
      method: endpoint.method,
      headers,
      body,
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    if (endpoint.responseType === EndpointResponseType.Json) {
      return response.json() as Promise<EndpointResponse<TEndpoint>>;
    }

    return response.arrayBuffer() as Promise<EndpointResponse<TEndpoint>>;
  }

  private buildUrl<TEndpoint extends AnyEndpoint>(endpoint: TEndpoint): string {
    const uri = this.applyPathParams(endpoint.uri, endpoint.path);
    const url = new URL(
      getApiBaseUrl(this.dataCenter) +
        (this.constructor as typeof Service).serviceUri +
        uri,
    );
    if (endpoint.query) {
      for (const [key, value] of Object.entries(endpoint.query)) {
        url.searchParams.append(key, value);
      }
    }
    url.searchParams.append("organization_id", this.organisationId);
    return url.toString();
  }

  private applyPathParams(uri: string, path: EndpointPath | undefined): string {
    return uri.replace(/\{([^/{}]+)\}/gu, (placeholder, key) => {
      const value = path?.[key];

      if (value === undefined) {
        throw new Error(`Missing path value for ${placeholder}`);
      }

      return encodeURIComponent(value);
    });
  }
}
