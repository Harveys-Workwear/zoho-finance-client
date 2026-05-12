// Generated from .api-samples/books/get-item.json.
// Review before publishing; sample-derived optionality may be incomplete.

export interface GetItemResponseItemTaxInformation {
  tax_specification: string;
  tax_specific_type: string;
  end_date: string;
  is_non_advol_tax: boolean;
  tax_groups_details: unknown[];
  type: string;
  type_formatted: string;
  country_code: string;
  percentage: number;
  id: string;
  text: string;
  status: string;
  start_date: string;
}

export interface GetItemResponseItemDefaultPriceBracket {
  start_quantity: number;
  end_quantity: number;
  pricebook_rate: number;
}

export interface GetItemResponseItemProductTaxCategory {
  tax_category_code: string;
  tax_category_name: string;
  description: string;
}

export interface GetItemResponseItemLockDetail {
  can_lock: boolean;
}

export interface GetItemResponseItemLockDetail2 {
  can_lock: boolean;
  custom_locks: unknown[];
  system_locks: unknown[];
}

export interface GetItemResponseItemCustomField {
  field_id: string;
  customfield_id: string;
  show_in_store: boolean;
  show_in_portal: boolean;
  is_active: boolean;
  index: number;
  label: string;
  show_on_pdf: boolean;
  edit_on_portal: boolean;
  edit_on_store: boolean;
  api_name: string;
  show_in_all_pdf: boolean;
  value_formatted: string;
  search_entity: string;
  data_type: string;
  placeholder: string;
  value: boolean;
  is_dependent_field: boolean;
}

export interface GetItemResponseItemCustomFieldHash {
  cf_enable_bulk_orders: string;
  cf_enable_bulk_orders_unformatted: boolean;
  cf_enable_bespoke_orders: string;
  cf_enable_bespoke_orders_unformatted: boolean;
}

export interface GetItemResponseItemLocation {
  location_id: string;
  location_name: string;
  status: string;
  is_primary: boolean;
  is_primary_location: boolean;
  is_item_mapped: boolean;
  location_asset_value: number;
  location_stock_on_hand: number;
  initial_stock: number;
  initial_stock_rate: number;
  location_available_stock: number;
  location_actual_available_stock: number;
  location_committed_stock: number;
  location_actual_committed_stock: number;
  location_available_for_sale_stock: number;
  location_actual_available_for_sale_stock: number;
  location_quantity_in_transit: number;
  is_general_location: boolean;
  sales_channels: unknown[];
}

export interface GetItemResponseItemPreferredVendor {
  vendor_id: string;
  vendor_name: string;
  is_primary: boolean;
  item_stock: number;
  item_price: number;
  last_modified_time: string;
}

export interface GetItemResponseItemDocument {
  can_send_in_mail: boolean;
  file_name: string;
  attachment_order: number;
  source: string;
  document_id: string;
  file_size: string;
  source_formatted: string;
  uploaded_by: string;
  file_type: string;
  file_size_formatted: string;
  uploaded_on: string;
  uploaded_by_id: string;
  alter_text: string;
  uploaded_on_date_formatted: string;
}

export interface GetItemResponseItem {
  item_id: string;
  name: string;
  sku: string;
  brand: string;
  manufacturer: string;
  product_subtype: string;
  purpose_of_use: string;
  item_code: unknown;
  image_name: string;
  image_type: string;
  status: string;
  source: string;
  is_linked_with_zohocrm: boolean;
  zcrm_product_id: string;
  crm_owner_id: string;
  unit: string;
  unit_id: string;
  description: string;
  rate: number;
  account_id: string;
  account_name: string;
  tax_id: string;
  tax_name: string;
  tax_percentage: number;
  tax_type: string;
  tax_status: string;
  tax_groups_details: unknown[];
  tax_country_code: string;
  tax_information: GetItemResponseItemTaxInformation;
  purchase_tax_information: string;
  is_default_tax_applied: boolean;
  is_taxable: boolean;
  tax_exemption_id: string;
  tax_exemption_code: string;
  tax_authorities: unknown[];
  associated_template_id: string;
  documents: GetItemResponseItemDocument[];
  purchase_description: string;
  pricebook_rate: number;
  pricing_scheme: string;
  price_brackets: unknown[];
  default_price_brackets: GetItemResponseItemDefaultPriceBracket[];
  sales_rate: number;
  purchase_rate: number;
  sales_margin: string;
  purchase_account_id: string;
  purchase_account_name: string;
  inventory_account_id: string;
  inventory_account_name: string;
  created_at: string;
  created_time: string;
  offline_created_date_with_time: string;
  last_modified_time: string;
  tags: string[];
  can_be_sold: boolean;
  can_be_purchased: boolean;
  track_inventory: boolean;
  item_type: string;
  product_type: string;
  inventory_valuation_method: string;
  tax_category_code: string;
  tax_category_name: string;
  product_tax_category: GetItemResponseItemProductTaxCategory;
  reorder_level: string;
  minimum_order_quantity: string;
  maximum_order_quantity: string;
  initial_stock: number;
  initial_stock_rate: number;
  total_initial_stock: number;
  vendor_id: string;
  vendor_name: string;
  stock_on_hand: number;
  asset_value: string;
  available_stock: number;
  committed_stock: number;
  available_for_sale_stock: number;
  include_in_tax_return: boolean;
  lock_details: GetItemResponseItemLockDetail;
  locked_actions: unknown[];
  lock_detail: GetItemResponseItemLockDetail2;
  locked_fields: unknown;
  custom_fields: GetItemResponseItemCustomField[];
  custom_field_hash: GetItemResponseItemCustomFieldHash;
  is_fulfillable: boolean;
  sales_channels: unknown[];
  locations: GetItemResponseItemLocation[];
  preferred_vendors: GetItemResponseItemPreferredVendor[];
  is_modifier_item: boolean;
  integration_references: unknown[];
  default_hosted_page_url: string;
}

export interface GetItemResponse {
  code: number;
  message: string;
  item: GetItemResponseItem;
}
