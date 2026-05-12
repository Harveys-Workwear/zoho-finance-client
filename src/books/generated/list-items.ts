// Generated from .api-samples/books/list-items.json.
// Review before publishing; sample-derived optionality may be incomplete.

export interface ListItemsResponseItemProductTaxCategory {
  tax_category_code: string;
  tax_category_name: string;
  description: string;
}

export interface ListItemsResponseItem {
  item_id: string;
  name: string;
  item_name: string;
  unit: string;
  status: string;
  source: string;
  is_linked_with_zohocrm: boolean;
  zcrm_product_id: string;
  description: string;
  rate: number;
  tax_id: string;
  tax_name: string;
  tax_percentage: number;
  purchase_account_id: string;
  purchase_account_name: string;
  account_id: string;
  account_name: string;
  purchase_description: string;
  purchase_rate: number;
  can_be_sold: boolean;
  can_be_purchased: boolean;
  track_inventory: boolean;
  item_type: string;
  product_type: string;
  is_taxable: boolean;
  tax_exemption_id: string;
  tax_exemption_code: string;
  stock_on_hand: number;
  has_attachment: boolean;
  available_stock: number;
  actual_available_stock: number;
  sku: string;
  reorder_level: string;
  image_name: string;
  image_type: string;
  product_tax_category: ListItemsResponseItemProductTaxCategory;
  image_document_id: string;
  created_time: string;
  last_modified_time: string;
  product_subtype: string;
  purpose_of_use: string;
  show_in_storefront: boolean;
  vendor_name: string;
  cf_enable_bulk_orders: string;
  cf_enable_bulk_orders_unformatted: boolean;
  cf_enable_bespoke_orders: string;
  cf_enable_bespoke_orders_unformatted: boolean;
  tax_category_code: string;
  tax_category_name: string;
  tags: unknown[];
}

export interface ListItemsResponsePageContext {
  page: number;
  per_page: number;
  has_more_page: boolean;
  report_name: string;
  applied_filter: string;
  custom_fields: unknown[];
  sort_column: string;
  sort_order: string;
}

export interface ListItemsResponse {
  code: number;
  message: string;
  items: ListItemsResponseItem[];
  page_context: ListItemsResponsePageContext;
}

