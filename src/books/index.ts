import { Service } from "@/service";
import {
  getItemEndpoint,
  listItemsEndpoint,
  ListItemsQuery,
} from "@/books/items";

export class ZohoBooksService extends Service {
  static serviceUri = "/books/v3";

  listItems = async (authToken: string, query?: ListItemsQuery) => {
    return this.request(authToken, { ...listItemsEndpoint, query });
  };

  getItem = async (authToken: string, itemId: string) => {
    const endpoint = {
      ...getItemEndpoint,
      path: { item_id: itemId },
    };
    return this.request(authToken, endpoint);
  };
}
