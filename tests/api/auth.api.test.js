const { expect } = require('chai')
const { getConfig } = require('../../support/driver')
const { publicRequest } = require('../../support/api')
const { validateWithSchema } = require('../../support/schemaValidator')
const { loadFixture } = require('../../support/api')

const ENDPOINT = '/api/auth/login'

describe('API @api @regression — POST /api/auth/login', function () {
  const config = getConfig()
  const VALID = { email: config.demoEmail, password: config.demoPassword }
  let res

  before(async function () {
    res = await publicRequest(ENDPOINT, { method: 'POST', body: VALID })
  })

  describe('Valid credentials @api', function () {
    it('returns status 200 @smoke @api', function () {
      expect(res.status).to.equal(200)
    })

    it('content-type is application/json', function () {
      expect(res.headers['content-type']).to.include('application/json')
    })

    it('body has token as non-empty string @smoke @api @critical', function () {
      expect(res.body.token).to.be.a('string').and.not.be.empty
    })

    it('validates response against auth-login schema', function () {
      validateWithSchema(res.body, loadFixture('schemas/auth-login.json'))
    })

    it('token can authenticate a subsequent request', async function () {
      const usersRes = await publicRequest('/api/users', {
        headers: { Authorization: `Bearer ${res.body.token}` },
      })
      expect(usersRes.status).to.equal(200)
    })
  })

  describe('Invalid credentials @api', function () {
    it('returns 401 for wrong password', async function () {
      const bad = await publicRequest(ENDPOINT, {
        method: 'POST',
        body: { email: VALID.email, password: 'wrong' },
      })
      expect(bad.status).to.equal(401)
    })

    it('returns 401 for unknown email', async function () {
      const bad = await publicRequest(ENDPOINT, {
        method: 'POST',
        body: { email: 'unknown@testflow.io', password: VALID.password },
      })
      expect(bad.status).to.equal(401)
    })
  })
})

describe('API @api @regression — Users & Health', function () {
  describe('GET /api/users @api', function () {
    let res

    before(async function () {
      res = await publicRequest('/api/users')
    })

    it('returns status 200 @smoke @api', function () {
      expect(res.status).to.equal(200)
    })

    it('body has a users array', function () {
      expect(res.body.users).to.be.an('array').and.have.length.greaterThan(0)
    })

    it('validates users list schema', function () {
      validateWithSchema(res.body, loadFixture('schemas/users-list.json'))
    })

    it('all emails are valid format', function () {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      res.body.users.forEach((user) => {
        expect(user.email).to.match(emailRegex)
      })
    })
  })

  describe('Error simulation endpoints @api', function () {
    it('GET /api/errors/404 returns 404', async function () {
      const res = await publicRequest('/api/errors/404')
      expect(res.status).to.equal(404)
    })

    it('GET /api/errors/422 returns 422', async function () {
      const res = await publicRequest('/api/errors/422')
      expect(res.status).to.equal(422)
    })
  })
})
