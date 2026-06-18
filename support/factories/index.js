const { faker } = require('@faker-js/faker')

class TeamMemberFactory {
  static createInvite(overrides = {}) {
    const unique = Date.now()
    return {
      name: overrides.name || `${faker.person.firstName()} ${faker.person.jobTitle()}`,
      email: overrides.email || `user.${unique}@testflow.io`,
      role: overrides.role || 'user',
    }
  }

  static createDuplicate() {
    return {
      name: 'Alice QA',
      email: 'alice@testflow.io',
      role: 'admin',
    }
  }
}

class WizardDataFactory {
  static createPersonalStep(overrides = {}) {
    return {
      name: overrides.name || faker.person.fullName(),
      email: overrides.email || faker.internet.email(),
      dob: overrides.dob || '1990-05-15',
      country: overrides.country || 'ca',
    }
  }

  static createPreferencesStep() {
    return {
      framework: 'cypress',
      role: 'qa',
      experience: '3',
    }
  }
}

module.exports = { TeamMemberFactory, WizardDataFactory }
