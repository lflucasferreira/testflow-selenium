const { expect } = require('chai')
const { validateWithSchema } = require('../schemaValidator')

function parseRequestBody(call) {
  if (!call?.request) return null
  if (call.request.body != null) return call.request.body
  return parseJsonSafe(call.request.postData)
}

function parseResponseBody(call) {
  if (!call?.response) return null
  if (call.response.json != null) return call.response.json
  return parseJsonSafe(call.response.body)
}

function parseJsonSafe(value) {
  if (value == null) return null
  if (typeof value === 'object') return value
  try {
    return JSON.parse(value)
  } catch {
    return value
  }
}

async function waitForIntercept(net, alias, timeout) {
  return net.waitFor(alias, { timeout })
}

function assertRequestStatus(call, status) {
  expect(call.response.status, `response status for ${call.alias}`).to.equal(status)
}

function assertRequestBodyKeys(call, keys) {
  const body = parseRequestBody(call)
  expect(body, 'request body').to.be.an('object')
  keys.forEach((key) => {
    expect(body, `request body key "${key}"`).to.have.property(key)
  })
  return body
}

function assertResponseHasToken(call) {
  const body = parseResponseBody(call)
  expect(body).to.have.property('token')
  expect(body.token).to.be.a('string').and.not.be.empty
  return body
}

function assertResponseSchema(call, schema) {
  const body = parseResponseBody(call)
  validateWithSchema(body, schema)
  return body
}

function assertResponseHeader(call, headerName, expectedValue) {
  const headers = call.response?.headers || {}
  const key = Object.keys(headers).find(
    (name) => name.toLowerCase() === headerName.toLowerCase(),
  )
  expect(key, `response header "${headerName}"`).to.exist
  if (expectedValue !== undefined) {
    expect(headers[key]).to.equal(expectedValue)
  }
  return headers[key]
}

module.exports = {
  waitForIntercept,
  parseRequestBody,
  parseResponseBody,
  assertRequestStatus,
  assertRequestBodyKeys,
  assertResponseHasToken,
  assertResponseSchema,
  assertResponseHeader,
}
