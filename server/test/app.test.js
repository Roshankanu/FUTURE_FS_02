import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { validationResult } from "express-validator";

import app from "../src/app.js";
import Admin from "../src/models/Admin.js";
import {
  listLeadValidation,
  updateLeadValidation,
} from "../src/middlewares/leadValidation.js";

let server;
let baseUrl;

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (!server) return;
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("health endpoint responds without a database connection", async () => {
  const response = await fetch(`${baseUrl}/`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
});

test("admin accounts have a unique role constraint", () => {
  const hasUniqueRoleIndex = Admin.schema.indexes().some(
    ([fields, options]) => fields.role === 1 && options.unique
  );

  assert.equal(hasUniqueRoleIndex, true);
});

test("auth route is reachable and rejects invalid login data", async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "invalid", password: "" }),
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, "Validation failed");
});

test("lead list validation treats blank filters as omitted", async () => {
  const request = {
    body: {},
    params: {},
    query: {
      status: "",
      source: "",
      page: "1",
      limit: "10",
      sortBy: "createdAt",
      order: "desc",
    },
  };

  await Promise.all(
    listLeadValidation.map((validation) => validation.run(request))
  );

  assert.equal(validationResult(request).isEmpty(), true);
});

test("lead updates only accept status and follow-up date", async () => {
  const invalidRequest = {
    body: {
      name: "Changed Name",
      status: "contacted",
    },
    params: {},
    query: {},
  };
  await Promise.all(
    updateLeadValidation.map((validation) => validation.run(invalidRequest))
  );
  assert.equal(validationResult(invalidRequest).isEmpty(), false);

  const validRequest = {
    body: {
      status: "contacted",
      followUpDate: "2026-12-18",
    },
    params: {},
    query: {},
  };
  await Promise.all(
    updateLeadValidation.map((validation) => validation.run(validRequest))
  );
  assert.equal(validationResult(validRequest).isEmpty(), true);
});

test("signup rejects an admin signup without an invite code", async () => {
  const response = await fetch(`${baseUrl}/api/auth/signup`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "Test Admin",
      email: "admin@example.com",
      password: "password123",
      role: "admin",
    }),
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.message, "Validation failed");
});

test("signup rejects a short password", async () => {
  const response = await fetch(`${baseUrl}/api/auth/signup`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "Test User",
      email: "user@example.com",
      password: "short",
      role: "admin",
      adminCode: "test-invite",
    }),
  });

  assert.equal(response.status, 400);
});

test("signup rejects user accounts", async () => {
  const response = await fetch(`${baseUrl}/api/auth/signup`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "Test User",
      email: "user@example.com",
      password: "password123",
      role: "user",
    }),
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.message, "Validation failed");
});

test("login rejects user accounts", async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: "user@example.com",
      password: "password123",
      role: "user",
    }),
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.message, "Validation failed");
});

test("public lead route does not require authentication", async () => {
  const response = await fetch(`${baseUrl}/api/leads/public`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({}),
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.message, "Validation failed");
});

test("submitting a lead requires login", async () => {
  const response = await fetch(`${baseUrl}/api/leads`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "Jane",
      email: "jane@example.com",
      message: "Hello",
    }),
  });

  assert.equal(response.status, 401);
});

test("admin and user lead routes reject requests without a token", async () => {
  for (const path of ["/api/leads", "/api/leads/stats", "/api/leads/my"]) {
    const response = await fetch(`${baseUrl}${path}`);
    assert.equal(response.status, 401, path);
  }
});

test("deleting an admin account requires authentication", async () => {
  const response = await fetch(`${baseUrl}/api/auth/me`, {
    method: "DELETE",
  });

  assert.equal(response.status, 401);
});