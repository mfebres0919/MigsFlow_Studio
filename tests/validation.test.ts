// Automatic checks for the sign-in code rules in lib/validation.ts. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { APP_CODE_LENGTH, cleanCode, CODE_LENGTH, validateAppCode, validateCode } from "../lib/validation.ts";

test("an authenticator app code is exactly 6 numbers", () => {
  assert.equal(APP_CODE_LENGTH, 6);
  assert.equal(validateAppCode("123456"), null);
  assert.match(validateAppCode("") ?? "", /Enter the 6-digit code/);
  assert.match(validateAppCode("12345") ?? "", /6 numbers/);
  assert.match(validateAppCode("1234567") ?? "", /6 numbers/);
  assert.match(validateAppCode("12a456") ?? "", /6 numbers/);
});

test("a typed code with a space or dash in the middle is tidied before checking", () => {
  assert.equal(cleanCode("123 456"), "123456");
  assert.equal(cleanCode("123-456"), "123456");
  assert.equal(validateAppCode(cleanCode(" 123 456 ")), null);
});

test("the emailed code still needs all of its digits", () => {
  assert.equal(validateCode("1".repeat(CODE_LENGTH)), null);
  assert.notEqual(validateCode("123456"), null);
});
