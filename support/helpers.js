const { By, until, Key } = require('selenium-webdriver')
const fs = require('fs')
const path = require('path')
const { TIMEOUTS } = require('./enums/timeouts')

function testIdSelector(testId) {
  return `[data-testid="${testId}"]`
}

function hookSelector(hook) {
  return `[data-cy-hook="${hook}"], [data-testid="${hook}"]`
}

class Helpers {
  constructor(driver) {
    this.driver = driver
  }

  async waitForLocated(locator, timeout = TIMEOUTS.DEFAULT) {
    return this.driver.wait(until.elementLocated(locator), timeout)
  }

  async waitForVisible(locator, timeout = TIMEOUTS.DEFAULT) {
    const element = await this.waitForLocated(locator, timeout)
    await this.driver.wait(until.elementIsVisible(element), timeout)
    return element
  }

  async getByTestId(testId, timeout = TIMEOUTS.DEFAULT) {
    return this.waitForVisible(By.css(testIdSelector(testId)), timeout)
  }

  async getLocatedByTestId(testId, timeout = TIMEOUTS.DEFAULT) {
    return this.waitForLocated(By.css(testIdSelector(testId)), timeout)
  }

  async getAllByTestId(testId, timeout = TIMEOUTS.DEFAULT) {
    await this.waitForLocated(By.css(testIdSelector(testId)), timeout)
    return this.driver.findElements(By.css(testIdSelector(testId)))
  }

  async getByHook(hook, timeout = TIMEOUTS.DEFAULT) {
    return this.waitForVisible(By.css(hookSelector(hook)), timeout)
  }

  async existsByTestId(testId, timeout = 2000) {
    try {
      await this.waitForLocated(By.css(testIdSelector(testId)), timeout)
      return true
    } catch {
      return false
    }
  }

  async isVisibleByTestId(testId, timeout = TIMEOUTS.DEFAULT) {
    try {
      const element = await this.getByTestId(testId, timeout)
      return await element.isDisplayed()
    } catch {
      return false
    }
  }

  async clickByTestId(testId) {
    const element = await this.getByTestId(testId)
    await element.click()
  }

  async typeByTestId(testId, text, { clear = true } = {}) {
    const element = await this.getByTestId(testId)
    if (clear) await element.clear()
    if (text) await element.sendKeys(text)
    await this.driver.executeScript(
      'arguments[0].dispatchEvent(new Event("input", { bubbles: true }));',
      element,
    )
  }

  async clickAndWaitForTestId(testId, timeout = TIMEOUTS.DEFAULT) {
    await this.clickByTestId(testId)
    await this.getByTestId(testId, timeout)
  }

  async selectByTestId(testId, value) {
    const element = await this.getByTestId(testId)
    const { Select } = require('selenium-webdriver/lib/select')
    const select = new Select(element)
    try {
      await select.selectByValue(value)
    } catch {
      await select.selectByVisibleText(value)
    }
  }

  async getTextByTestId(testId) {
    const element = await this.getByTestId(testId)
    return element.getText()
  }

  async getAttributeByTestId(testId, attribute) {
    const element = await this.getByTestId(testId)
    return element.getAttribute(attribute)
  }

  async getValueByTestId(testId) {
    return this.getAttributeByTestId(testId, 'value')
  }

  async pressEscape() {
    await this.driver.actions().sendKeys(Key.ESCAPE).perform()
  }

  async pressBodyKey(key) {
    const body = await this.driver.findElement(By.css('body'))
    await body.sendKeys(key)
  }

  async getCurrentUrl() {
    return this.driver.getCurrentUrl()
  }

  async getTitle() {
    return this.driver.getTitle()
  }

  async getTableRows(tableTestId = 'users-table') {
    const table = await this.getByTestId(tableTestId)
    return table.findElements(By.css('tbody tr'))
  }

  async getTableCell(rowId, field) {
    return this.getByTestId(`cell-${field}-${rowId}`)
  }

  async searchTable(term) {
    await this.typeByTestId('table-search', term)
  }

  async executeScript(script, ...args) {
    return this.driver.executeScript(script, ...args)
  }

  async readSessionStorage(key) {
    return this.executeScript('return sessionStorage.getItem(arguments[0]);', key)
  }

  async readLocalStorage(key) {
    return this.executeScript('return localStorage.getItem(arguments[0]);', key)
  }

  async skipOnboardingTour() {
    await this.executeScript("localStorage.setItem('onboarding-dismissed', 'true');")
  }

  async acceptAlert() {
    const alert = await this.driver.switchTo().alert()
    const text = await alert.getText()
    await alert.accept()
    return text
  }

  async dismissAlert() {
    const alert = await this.driver.switchTo().alert()
    const text = await alert.getText()
    await alert.dismiss()
    return text
  }

  async takeScreenshot(name) {
    const screenshot = await this.driver.takeScreenshot()
    const dir = path.join(process.cwd(), 'screenshots')
    fs.mkdirSync(dir, { recursive: true })
    const filePath = path.join(dir, `${name}.png`)
    fs.writeFileSync(filePath, screenshot, 'base64')
    return filePath
  }

  async setValueByTestId(testId, value) {
    await this.driver.executeScript(
      `const el = document.querySelector('[data-testid="' + arguments[0] + '"]');
       el.value = arguments[1];
       el.dispatchEvent(new Event('input', { bubbles: true }));
       el.dispatchEvent(new Event('change', { bubbles: true }));`,
      testId,
      value,
    )
  }

  async clearFieldByTestId(testId) {
    const element = await this.getByTestId(testId)
    await element.clear()
    await this.driver.executeScript(
      'arguments[0].dispatchEvent(new Event("input", { bubbles: true }));',
      element,
    )
  }

  async wait(ms) {
    await this.driver.sleep(ms)
  }

  async elementsCount(locator) {
    const elements = await this.driver.findElements(locator)
    return elements.length
  }

  async countByTestIdPrefix(prefix) {
    return this.elementsCount(By.css(`[data-testid^="${prefix}"]`))
  }
}

module.exports = { Helpers, testIdSelector, hookSelector }
