import {
  defineEndpoint,
  EndpointMethod,
  EndpointResponseType,
} from "@/service";
import { ListItemsResponse } from "@/books/generated/list-items";
import { GetItemResponse } from "@/books/generated/get-item";

export const listItemsEndpoint = defineEndpoint<
  ListItemsResponse,
  never,
  ListItemsQuery
>({
  method: EndpointMethod.GET,
  uri: "/items",
  responseType: EndpointResponseType.Json,
});

export const getItemEndpoint = defineEndpoint<GetItemResponse, never, never>({
  method: EndpointMethod.GET,
  uri: "/items/{item_id}",
  responseType: EndpointResponseType.Json,
});

export interface ListItemsQuery extends Record<string, string> {
  name?: string;
  name_startswith?: string;
  name_contains?: string;
  description?: string;
  description_startswith?: string;
  description_contains?: string;
  rate?: string;
  rate_less_than?: string;
  rate_less_equals?: string;
  rate_greater_than?: string;
  rate_greater_equals?: string;
  tax_id?: string;
  tax_name?: string;
  is_taxable?: string;
  tax_exemption_id?: string;
  account_id?: string;
  filter_by?: "Status.All" | "Status.Active" | "Status.Inactive";
  search_text?: string;
  sort_column?: "name" | "rate" | "tax_name";
  sat_item_key_code?: string;
  unitkey_code?: string;
  page?: string;
  per_page?: string;
}
