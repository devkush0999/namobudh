import { latin } from "../../model";

export const demoCode = "482916";
export const normalizeDigits = (value: string) =>
  latin(value).replace(/\D/g, "");
export const isPhoneNumber = (value: string) => /^[6-9]\d{9}$/.test(value);
export const isEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
