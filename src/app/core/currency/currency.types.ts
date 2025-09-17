export interface CurrencyApiResponse {
  status: boolean;
  message: string;
  data: Currency[];
  count: number;
}

export interface Currency {
  _id: string;
  name: string;
  isoCode: string;
  USD_value: number;
  USD_vale_date: string; // ISO date string
  createdAt: string;
  updatedAt: string;
  __v: number;
}
