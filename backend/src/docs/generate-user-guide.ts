import * as PDFDocument from 'pdfkit';
import * as fs from 'fs';
import * as path from 'path';

// Create user guide PDF
export function generateUserGuide() {
  // Create a new PDF document
  const doc = new PDFDocument();
  const filePath = path.join('docs', 'user-guide.pdf');
  
  // Ensure docs directory exists
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  // Pipe to a writable stream
  doc.pipe(fs.createWriteStream(filePath));

  // Add title
  doc.fontSize(24).text('Руководство пользователя системы учета склада', { align: 'center' });
  doc.moveDown();

  // Add table of contents
  doc.fontSize(16).text('Содержание:', { underline: true });
  doc.fontSize(12);
  doc.text('1. Введение .................................................... 3');
  doc.text('2. Регистрация и вход ........................................ 4');
  doc.text('3. Операции прихода .......................................... 5');
  doc.text('4. Операции расхода .......................................... 6');
  doc.text('5. Инвентаризация ............................................ 7');
  doc.text('6. Просмотр отчетов .......................................... 8');
  doc.text('7. Администрирование ......................................... 9');
  doc.moveDown();

  // Section 1 - Introduction
  doc.fontSize(16).text('1. Введение', { underline: true });
  doc.fontSize(12);
  doc.text('Система учета склада предназначена для управления остатками, приходами, расходами и инвентаризациями на складе. Она предоставляет удобный интерфейс для кладовщиков, менеджеров и администраторов.', { continued: true });
  doc.moveDown(2);

  // Section 2 - Registration and Login
  doc.fontSize(16).text('2. Регистрация и вход', { underline: true });
  doc.fontSize(12);
  doc.text('После получения учетной записи от администратора системы вы можете войти в систему, используя предоставленные данные. Для входа в систему используйте экран аутентификации.', { continued: true });
  doc.moveDown();

  // Login steps
  doc.text('• Введите ваш логин и пароль');
  doc.text('• Нажмите кнопку "Войти"');
  doc.text('• Если включена двухфакторная аутентификация, введите одноразовый пароль из приложения или SMS');
  doc.moveDown();

  // Section 3 - Incoming Operations
  doc.fontSize(16).text('3. Операции прихода', { underline: true });
  doc.fontSize(12);
  doc.text('Для проведения операции прихода следуйте этим шагам:', { continued: true });
  doc.moveDown();

  // Incoming steps
  doc.text('• Перейдите в раздел "Операции"');
  doc.text('• Выберите "Приход"');
  doc.text('• Отсканируйте штрих-код товара');
  doc.text('• Подтвердите или измените количество');
  doc.text('• Выберите ячейку для хранения');
  doc.text('• Подтвердите операцию');
  doc.moveDown();

  // Section 4 - Outgoing Operations
  doc.fontSize(16).text('4. Операции расхода', { underline: true });
  doc.fontSize(12);
  doc.text('Для проведения операции расхода:', { continued: true });
  doc.moveDown();

  // Outgoing steps
  doc.text('• Перейдите в раздел "Операции"');
  doc.text('• Выберите "Расход"');
  doc.text('• Отсканируйте штрих-код товара');
  doc.text('• Укажите количество для расхода');
  doc.text('• Подтвердите операцию');
  doc.moveDown();

  // Section 5 - Inventory
  doc.fontSize(16).text('5. Инвентаризация', { underline: true });
  doc.fontSize(12);
  doc.text('Для проведения инвентаризации:', { continued: true });
  doc.moveDown();

  // Inventory steps
  doc.text('• Перейдите в раздел "Инвентаризация"');
  doc.text('• Выберите склад и ячейку для инвентаризации');
  doc.text('• Отсканируйте штрих-код товара');
  doc.text('• Введите фактическое количество');
  doc.text('• Сравните с системным остатком');
  doc.text('• При необходимости подтвердите расхождение');
  doc.moveDown();

  // Section 6 - Reports
  doc.fontSize(16).text('6. Просмотр отчетов', { underline: true });
  doc.fontSize(12);
  doc.text('В разделе "Отчеты" вы можете:', { continued: true });
  doc.moveDown();

  // Reports features
  doc.text('• Просматривать остатки по товарам');
  doc.text('• Проверять просроченные партии');
  doc.text('• Просматривать историю движений');
  doc.text('• Скачивать отчеты в формате Excel');
  doc.moveDown();

  // Section 7 - Administration
  doc.fontSize(16).text('7. Администрирование', { underline: true });
  doc.fontSize(12);
  doc.text('Для пользователей с административными правами доступны дополнительные функции:', { continued: true });
  doc.moveDown();

  // Admin features
  doc.text('• Управление пользователями');
  doc.text('• Настройка параметров системы');
  doc.text('• Просмотр всех отчетов');
  doc.text('• Доступ к мониторингу системы');
  doc.moveDown();

  // Add footer
  doc.page.margins.top = doc.y;
  doc.text('© 2025 Система учета склада. Все права защищены.', 0, doc.page.height - 60, { align: 'center' });

  // Finalize PDF file
  doc.end();

  console.log(`User guide generated at: ${filePath}`);
  return filePath;
}

// Generate the user guide
generateUserGuide();