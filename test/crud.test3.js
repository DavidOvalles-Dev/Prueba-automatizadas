const { Builder, By, until } = require('selenium-webdriver');
const { expect } = require('chai');
const { ServiceBuilder } = require('selenium-webdriver/chrome');
const fs = require('fs');
const path = require('path');


const chromedriverPath = 'C:\\pruebas-automatizadas-selenium\\chromedriver.exe';
const serviceBuilder = new ServiceBuilder(chromedriverPath);

describe('Pruebas de la Aplicación', function() {
    this.timeout(45000);
    let driver;

    before(async function() {
        driver = await new Builder()
            .forBrowser('chrome')
            .setChromeService(serviceBuilder)
            .build();
        await driver.get('http://localhost:8081/');
    });

    after(async function() {
        if (driver) {
            // driver.quit(); 
        }
    });

    // Hook para tomar capturas de pantalla si una prueba falla
    afterEach(async function() {
        if (this.currentTest.state === 'failed') {
            const testTitle = this.currentTest.fullTitle().replace(/ /g, '_');
            const reportDir = path.join(__dirname, 'mochawesome-report', 'screenshots');
            
            // Crea la carpeta de screenshots si no existe
            if (!fs.existsSync(reportDir)) {
                fs.mkdirSync(reportDir, { recursive: true });
            }
            
            const screenshotPath = path.join(reportDir, `${testTitle}.png`);
            await driver.takeScreenshot().then(
                function(image) {
                    fs.writeFileSync(screenshotPath, image, 'base64');
                }
            );
        }
    });

    // --- Pruebas de Login ---
    describe('Pruebas de Login', function() {

        it('Debería iniciar sesión correctamente (Camino feliz)', async function() {
            const usernameInput = await driver.findElement(By.id('username-input'));
            const passwordInput = await driver.findElement(By.id('password-input'));
            const loginButton = await driver.findElement(By.css('#login-form button'));

            await usernameInput.sendKeys('admin');
            await passwordInput.sendKeys('12345');
            await loginButton.click();

            const crudSection = await driver.wait(until.elementLocated(By.id('crud-section')), 5000);
            expect(await crudSection.isDisplayed()).to.be.true;
        });

        it('No debería iniciar sesión con credenciales incorrectas (Prueba negativa con captura)', async function() {
            await driver.executeScript('localStorage.clear();');
            await driver.navigate().refresh();

            const usernameInput = await driver.findElement(By.id('username-input'));
            const passwordInput = await driver.findElement(By.id('password-input'));
            const loginButton = await driver.findElement(By.css('#login-form button'));

            await usernameInput.sendKeys('usuario_incorrecto');
            await passwordInput.sendKeys('clave_incorrecta');
            await loginButton.click();

            const errorMessage = await driver.wait(until.elementLocated(By.id('error-message')), 5000);
            expect(await errorMessage.isDisplayed()).to.be.true;
        });

    });

    // --- Pruebas CRUD de Tareas ---
    describe('Pruebas CRUD de Tareas', function() {

        beforeEach(async function() {
            await driver.executeScript('localStorage.setItem("isLoggedIn", "true");');
            await driver.navigate().refresh();
        });

        it('Debería añadir una nueva tarea (Crear - Camino feliz)', async function() {
            const taskInput = await driver.findElement(By.id('task-input'));
            await taskInput.sendKeys('Comprar leche');
            await driver.findElement(By.css('#task-form button')).click();

            const createdTask = await driver.wait(until.elementLocated(By.xpath('//li[text()="Comprar leche"]')), 5000);
            expect(await createdTask.isDisplayed()).to.be.true;
        });

        it('Debería actualizar una tarea existente (Actualizar - Camino feliz)', async function() {
            const taskInput = await driver.findElement(By.id('task-input'));
            await taskInput.sendKeys('Tarea a actualizar');
            await driver.findElement(By.css('#task-form button')).click();

            const editButton = await driver.wait(until.elementLocated(By.xpath('//li[text()="Tarea a actualizar"]/button[text()="Editar"]')), 5000);
            await editButton.click();

            const alert = await driver.switchTo().alert();
            await alert.sendKeys('Tarea actualizada');
            await alert.accept();

            const updatedTask = await driver.wait(until.elementLocated(By.xpath('//li[text()="Tarea actualizada"]')), 5000);
            expect(await updatedTask.isDisplayed()).to.be.true;
        });

        it('Debería eliminar una tarea existente después de 10 segundos', async function() {
            const taskInput = await driver.findElement(By.id('task-input'));
            await taskInput.sendKeys('Tarea a eliminar');
            await driver.findElement(By.css('#task-form button')).click();
            
            const createdTask = await driver.wait(until.elementLocated(By.xpath('//li[text()="Tarea a eliminar"]')), 5000);
            expect(await createdTask.isDisplayed()).to.be.true;

            await driver.sleep(10000);

            const deleteButton = await driver.findElement(By.xpath('//li[text()="Tarea a eliminar"]/button[text()="Eliminar"]'));
            await deleteButton.click();

            const tasks = await driver.findElements(By.xpath('//li[text()="Tarea a eliminar"]'));
            expect(tasks.length).to.equal(0);
        });
    });
});