// The sim run's jest config with the experience recorder added.

'use strict'

const path = require('node:path')

const MOBILE = path.resolve(__dirname, '../../axiomancer-mobile')
const base = require(path.join(MOBILE, 'sim/jest.config.js'))

module.exports = {
  ...base,
  rootDir: MOBILE,
  setupFilesAfterEnv: [...base.setupFilesAfterEnv, path.join(__dirname, 'setup.cjs')],
}
