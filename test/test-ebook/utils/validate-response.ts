// test/test-ebook/utils/validate-response.ts
export const validateError = (res: any, expected: string) => {
  expect(res.status).toBe(400);
  expect(res.body.message).toContain(expected);
};



// test/test-ebook/utils/validate-response.ts
export const validateSuccess = (res: any, status = 201) => {  // ← 201
  expect(res.status).toBe(status);
  expect(res.body.success).toBe(true);
  expect(res.body.data).toHaveProperty('id_ebook');
};