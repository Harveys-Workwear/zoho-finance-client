import { ZohoBooksService } from "@/books";

class ZohoFinanceClient {
  books: ZohoBooksService;

  constructor(
    private organisationId: string,
    private dataCenter: string,
  ) {
    this.books = new ZohoBooksService(this.organisationId, this.dataCenter);
  }
}

export default ZohoFinanceClient;
