import { CardType, Currency } from "../types/payment";

export interface TestCard {
  brand: string;
  type: CardType;
  number: string;
  expiry: string;
  cvv: string;
  cardholderName: string;
  amount: string;
  currency: Currency;
}

export const TEST_CARDS: readonly TestCard[] = [
  {
    brand: "Visa",
    type: "visa",
    number: "4111 1111 1111 1111",
    expiry: "12/34",
    cvv: "123",
    cardholderName: "Jane Doe",
    amount: "499.00",
    currency: "INR",
  },
  {
    brand: "Mastercard",
    type: "mastercard",
    number: "5555 5555 5555 4444",
    expiry: "12/34",
    cvv: "123",
    cardholderName: "John Smith",
    amount: "29.99",
    currency: "USD",
  },
  {
    brand: "American Express",
    type: "amex",
    number: "3782 822463 10005",
    expiry: "12/34",
    cvv: "1234",
    cardholderName: "Alex Carter",
    amount: "150.00",
    currency: "USD",
  },
];

export const TEST_DATA_REFERENCE_URL =
  "https://developer.mastercard.com/unified-checkout-solutions/documentation/testing/test_data/";
